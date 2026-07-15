package com.example.demo.service.impl;

import com.example.demo.dto.IpkResponse;
import com.example.demo.dto.RegistrasiMKDTO;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.model.*;
import com.example.demo.repository.KelasRepository;
import com.example.demo.repository.MahasiswaRepository;
import com.example.demo.repository.RegistrasiMKRepository;
import com.example.demo.service.RegistrasiMKService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RegistrasiMKServiceImpl implements RegistrasiMKService {

    private final RegistrasiMKRepository registrasiMKRepository;
    private final MahasiswaRepository mahasiswaRepository;
    private final KelasRepository kelasRepository;

    // Konversi nilai huruf ke bobot angka
    private double getBobotNilai(String nilai) {
        if (nilai == null) return 0.0;
        return switch (nilai.toUpperCase()) {
            case "A"  -> 4.0;
            case "AB" -> 3.5;
            case "B"  -> 3.0;
            case "BC" -> 2.5;
            case "C"  -> 2.0;
            case "D"  -> 1.0;
            case "E"  -> 0.0;
            default   -> 0.0;
        };
    }

    private boolean isNilaiLulus(String nilai) {
        if (nilai == null) return false;
        return !nilai.equalsIgnoreCase("E");
    }

    @Override
    public RegistrasiMK registerMataKuliah(RegistrasiMKDTO registrasiMKDTO) {
        Mahasiswa mahasiswa = mahasiswaRepository.findById(registrasiMKDTO.getMahasiswaId())
                .orElseThrow(() -> new ResourceNotFoundException("Mahasiswa not found with id: " + registrasiMKDTO.getMahasiswaId()));

        Kelas kelas = kelasRepository.findById(registrasiMKDTO.getKelasId())
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with id: " + registrasiMKDTO.getKelasId()));

        // Cek duplikat registrasi
        if (registrasiMKRepository.existsByMahasiswaIdAndKelasId(registrasiMKDTO.getMahasiswaId(), registrasiMKDTO.getKelasId())) {
            throw new BadRequestException("Mahasiswa is already registered in this class");
        }

        // === SEMESTER LIFECYCLE: Hanya boleh registrasi saat PRE_SEMESTER ===
        if (kelas.getSemesterEntity() != null) {
            SemesterStatus semStatus = kelas.getSemesterEntity().getStatus();
            if (semStatus != SemesterStatus.PRE_SEMESTER) {
                throw new BadRequestException(
                    "Registrasi MK hanya bisa dilakukan saat semester berstatus PRE_SEMESTER. "
                    + "Status semester '" + kelas.getSemesterEntity().getNamaSemester() + "': " + semStatus
                );
            }
        }

        // === FITUR 2: Validasi Kuota Kelas ===
        long jumlahTerdaftar = registrasiMKRepository.countByKelasId(kelas.getId());
        if (jumlahTerdaftar >= kelas.getKapasitas()) {
            throw new BadRequestException("Class is full. Capacity: " + kelas.getKapasitas() + ", Enrolled: " + jumlahTerdaftar);
        }

        // === FITUR 3: Validasi Prasyarat Mata Kuliah ===
        List<MataKuliah> prasyaratList = kelas.getMataKuliah().getPrasyarat();
        if (prasyaratList != null && !prasyaratList.isEmpty()) {
            // Ambil semua registrasi mahasiswa yang sudah ada nilai lulus
            List<RegistrasiMK> riwayatLulus = registrasiMKRepository.findByMahasiswaIdAndNilaiIsNotNull(mahasiswa.getId())
                    .stream()
                    .filter(r -> isNilaiLulus(r.getNilai()) && "APPROVED".equalsIgnoreCase(r.getStatus()))
                    .collect(Collectors.toList());

            Set<Long> mataKuliahLulus = riwayatLulus.stream()
                    .map(r -> r.getKelas().getMataKuliah().getId())
                    .collect(Collectors.toSet());

            List<String> prasyaratBelumLulus = prasyaratList.stream()
                    .filter(mk -> !mataKuliahLulus.contains(mk.getId()))
                    .map(mk -> mk.getKodeMk() + " - " + mk.getNamaMk())
                    .collect(Collectors.toList());

            if (!prasyaratBelumLulus.isEmpty()) {
                throw new BadRequestException("Prerequisite course(s) not yet passed: " + String.join(", ", prasyaratBelumLulus));
            }
        }

        // === FITUR 4: Deteksi Bentrok Jadwal ===
        if (kelas.getHari() != null && kelas.getJamMulai() != null && kelas.getJamSelesai() != null) {
            // Cek bentrok jadwal mahasiswa
            List<RegistrasiMK> kelasHariIni = registrasiMKRepository.findByMahasiswaIdAndKelasHari(
                    mahasiswa.getId(), kelas.getHari());

            for (RegistrasiMK reg : kelasHariIni) {
                Kelas kelasTerdaftar = reg.getKelas();
                if (kelasTerdaftar.getJamMulai() != null && kelasTerdaftar.getJamSelesai() != null) {
                    // Cek overlap: mulai < selesai_lain && selesai > mulai_lain
                    boolean bentrok = kelas.getJamMulai().isBefore(kelasTerdaftar.getJamSelesai())
                            && kelas.getJamSelesai().isAfter(kelasTerdaftar.getJamMulai());
                    if (bentrok) {
                        throw new BadRequestException(
                            "Schedule conflict detected with class: " + kelasTerdaftar.getNamaKelas()
                            + " (" + kelasTerdaftar.getJamMulai() + " - " + kelasTerdaftar.getJamSelesai() + ")"
                        );
                    }
                }
            }

            // Cek bentrok jadwal dosen
            List<Kelas> kelasDosen = kelasRepository.findByDosenIdAndHari(kelas.getDosen().getId(), kelas.getHari());
            for (Kelas kelasDosens : kelasDosen) {
                if (kelasDosens.getId().equals(kelas.getId())) continue; // skip kelas yang sama
                if (kelasDosens.getJamMulai() != null && kelasDosens.getJamSelesai() != null) {
                    boolean bentrok = kelas.getJamMulai().isBefore(kelasDosens.getJamSelesai())
                            && kelas.getJamSelesai().isAfter(kelasDosens.getJamMulai());
                    if (bentrok) {
                        throw new BadRequestException(
                            "Lecturer schedule conflict: Dosen " + kelas.getDosen().getNama()
                            + " already has class: " + kelasDosens.getNamaKelas()
                            + " (" + kelasDosens.getJamMulai() + " - " + kelasDosens.getJamSelesai() + ")"
                        );
                    }
                }
            }
        }

        String status = registrasiMKDTO.getStatus() != null ? registrasiMKDTO.getStatus() : "PENDING";

        RegistrasiMK registration = RegistrasiMK.builder()
                .mahasiswa(mahasiswa)
                .kelas(kelas)
                .tanggalRegistrasi(LocalDate.now())
                .status(status)
                .nilai(registrasiMKDTO.getNilai())
                .build();

        return registrasiMKRepository.save(registration);
    }

    @Override
    public RegistrasiMK getRegistrationById(Long id) {
        return registrasiMKRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found with id: " + id));
    }

    @Override
    public List<RegistrasiMK> getAllRegistrations() {
        return registrasiMKRepository.findAll();
    }

    @Override
    public List<RegistrasiMK> getRegistrationsByMahasiswa(Long mahasiswaId) {
        if (!mahasiswaRepository.existsById(mahasiswaId)) {
            throw new ResourceNotFoundException("Mahasiswa not found with id: " + mahasiswaId);
        }
        return registrasiMKRepository.findByMahasiswaId(mahasiswaId);
    }

    @Override
    public List<RegistrasiMK> getRegistrationsByKelas(Long kelasId) {
        if (!kelasRepository.existsById(kelasId)) {
            throw new ResourceNotFoundException("Class not found with id: " + kelasId);
        }
        return registrasiMKRepository.findByKelasId(kelasId);
    }

    @Override
    public List<RegistrasiMK> getRegistrationsByDosen(Long dosenId) {
        return registrasiMKRepository.findByKelasDosenId(dosenId);
    }

    @Override
    public RegistrasiMK updateStatus(Long id, String status) {
        RegistrasiMK registration = getRegistrationById(id);
        registration.setStatus(status.toUpperCase());
        return registrasiMKRepository.save(registration);
    }

    @Override
    public RegistrasiMK updateNilai(Long id, String nilai) {
        RegistrasiMK registration = getRegistrationById(id);

        // === SEMESTER LIFECYCLE: Input nilai hanya boleh saat POST_SEMESTER ===
        if (registration.getKelas().getSemesterEntity() != null) {
            SemesterStatus semStatus = registration.getKelas().getSemesterEntity().getStatus();
            if (semStatus != SemesterStatus.POST_SEMESTER) {
                throw new BadRequestException(
                    "Input nilai hanya bisa dilakukan saat semester berstatus POST_SEMESTER. "
                    + "Status semester '" + registration.getKelas().getSemesterEntity().getNamaSemester() + "': " + semStatus
                );
            }
        }

        registration.setNilai(nilai.toUpperCase());
        return registrasiMKRepository.save(registration);
    }

    @Override
    public void cancelRegistration(Long id) {
        RegistrasiMK registration = getRegistrationById(id);

        // === SEMESTER LIFECYCLE: Batal registrasi hanya boleh saat PRE_SEMESTER ===
        if (registration.getKelas().getSemesterEntity() != null) {
            SemesterStatus semStatus = registration.getKelas().getSemesterEntity().getStatus();
            if (semStatus != SemesterStatus.PRE_SEMESTER) {
                throw new BadRequestException(
                    "Pembatalan registrasi hanya bisa dilakukan saat semester berstatus PRE_SEMESTER. "
                    + "Status semester '" + registration.getKelas().getSemesterEntity().getNamaSemester() + "': " + semStatus
                );
            }
        }

        registrasiMKRepository.delete(registration);
    }

    // =========================================================
    // FITUR 1: Perhitungan IPK / IPS
    // =========================================================

    @Override
    public IpkResponse calculateIpk(Long mahasiswaId) {
        Mahasiswa mahasiswa = mahasiswaRepository.findById(mahasiswaId)
                .orElseThrow(() -> new ResourceNotFoundException("Mahasiswa not found with id: " + mahasiswaId));

        List<RegistrasiMK> registrasi = registrasiMKRepository.findByMahasiswaIdAndNilaiIsNotNull(mahasiswaId)
                .stream()
                .filter(r -> "APPROVED".equalsIgnoreCase(r.getStatus()))
                .collect(Collectors.toList());

        // Kelompokkan per semester
        Map<Integer, List<RegistrasiMK>> perSemester = registrasi.stream()
                .collect(Collectors.groupingBy(r -> r.getKelas().getSemesterKe()));

        List<IpkResponse.SemesterDetail> rincian = new ArrayList<>();
        double totalBobot = 0;
        int totalSksAmbil = 0;
        int totalSksLulus = 0;

        for (Map.Entry<Integer, List<RegistrasiMK>> entry : new TreeMap<>(perSemester).entrySet()) {
            int semester = entry.getKey();
            List<RegistrasiMK> regSemester = entry.getValue();

            double bobotSemester = 0;
            int sksAmbilSemester = 0;
            int sksLulusSemester = 0;
            List<IpkResponse.MataKuliahNilai> mkNilai = new ArrayList<>();

            for (RegistrasiMK reg : regSemester) {
                MataKuliah mk = reg.getKelas().getMataKuliah();
                int sks = mk.getSks();
                double bobot = getBobotNilai(reg.getNilai());
                boolean lulus = isNilaiLulus(reg.getNilai());

                bobotSemester += bobot * sks;
                sksAmbilSemester += sks;
                if (lulus) sksLulusSemester += sks;

                mkNilai.add(IpkResponse.MataKuliahNilai.builder()
                        .kodeMk(mk.getKodeMk())
                        .namaMk(mk.getNamaMk())
                        .sks(sks)
                        .nilai(reg.getNilai())
                        .bobotNilai(bobot)
                        .build());
            }

            double ips = sksAmbilSemester > 0 ? Math.round((bobotSemester / sksAmbilSemester) * 100.0) / 100.0 : 0.0;

            rincian.add(IpkResponse.SemesterDetail.builder()
                    .semester(semester)
                    .ips(ips)
                    .sksAmbil(sksAmbilSemester)
                    .sksLulus(sksLulusSemester)
                    .mataKuliah(mkNilai)
                    .build());

            totalBobot += bobotSemester;
            totalSksAmbil += sksAmbilSemester;
            totalSksLulus += sksLulusSemester;
        }

        double ipk = totalSksAmbil > 0 ? Math.round((totalBobot / totalSksAmbil) * 100.0) / 100.0 : 0.0;

        return IpkResponse.builder()
                .mahasiswaId(mahasiswaId)
                .nama(mahasiswa.getNama())
                .nim(mahasiswa.getNim())
                .ipk(ipk)
                .totalSksLulus(totalSksLulus)
                .rincianPerSemester(rincian)
                .build();
    }

    @Override
    public IpkResponse calculateIps(Long mahasiswaId, Integer semester) {
        Mahasiswa mahasiswa = mahasiswaRepository.findById(mahasiswaId)
                .orElseThrow(() -> new ResourceNotFoundException("Mahasiswa not found with id: " + mahasiswaId));

        List<RegistrasiMK> registrasi = registrasiMKRepository.findByMahasiswaIdAndNilaiIsNotNull(mahasiswaId)
                .stream()
                .filter(r -> "APPROVED".equalsIgnoreCase(r.getStatus()) && r.getKelas().getSemesterKe().equals(semester))
                .collect(Collectors.toList());

        double bobotTotal = 0;
        int sksAmbil = 0;
        int sksLulus = 0;
        List<IpkResponse.MataKuliahNilai> mkNilai = new ArrayList<>();

        for (RegistrasiMK reg : registrasi) {
            MataKuliah mk = reg.getKelas().getMataKuliah();
            int sks = mk.getSks();
            double bobot = getBobotNilai(reg.getNilai());

            bobotTotal += bobot * sks;
            sksAmbil += sks;
            if (isNilaiLulus(reg.getNilai())) sksLulus += sks;

            mkNilai.add(IpkResponse.MataKuliahNilai.builder()
                    .kodeMk(mk.getKodeMk())
                    .namaMk(mk.getNamaMk())
                    .sks(sks)
                    .nilai(reg.getNilai())
                    .bobotNilai(bobot)
                    .build());
        }

        double ips = sksAmbil > 0 ? Math.round((bobotTotal / sksAmbil) * 100.0) / 100.0 : 0.0;

        IpkResponse.SemesterDetail detail = IpkResponse.SemesterDetail.builder()
                .semester(semester)
                .ips(ips)
                .sksAmbil(sksAmbil)
                .sksLulus(sksLulus)
                .mataKuliah(mkNilai)
                .build();

        return IpkResponse.builder()
                .mahasiswaId(mahasiswaId)
                .nama(mahasiswa.getNama())
                .nim(mahasiswa.getNim())
                .ipk(ips) // untuk endpoint IPS, ipk field diisi IPS semester ini
                .totalSksLulus(sksLulus)
                .rincianPerSemester(List.of(detail))
                .build();
    }
}
