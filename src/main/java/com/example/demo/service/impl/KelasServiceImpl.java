package com.example.demo.service.impl;

import com.example.demo.dto.KelasDTO;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.model.*;
import com.example.demo.repository.DosenRepository;
import com.example.demo.repository.KelasRepository;
import com.example.demo.repository.MataKuliahRepository;
import com.example.demo.repository.SemesterRepository;
import com.example.demo.service.KelasService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class KelasServiceImpl implements KelasService {

    private final KelasRepository kelasRepository;
    private final MataKuliahRepository mataKuliahRepository;
    private final DosenRepository dosenRepository;
    private final SemesterRepository semesterRepository;

    @Override
    public Kelas createKelas(KelasDTO kelasDTO) {
        MataKuliah mataKuliah = mataKuliahRepository.findById(kelasDTO.getMataKuliahId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + kelasDTO.getMataKuliahId()));

        Dosen dosen = dosenRepository.findById(kelasDTO.getDosenId())
                .orElseThrow(() -> new ResourceNotFoundException("Lecturer not found with id: " + kelasDTO.getDosenId()));

        Semester semesterEntity = null;
        if (kelasDTO.getSemesterId() != null) {
            semesterEntity = semesterRepository.findById(kelasDTO.getSemesterId())
                    .orElseThrow(() -> new ResourceNotFoundException("Semester not found with id: " + kelasDTO.getSemesterId()));
        }

        // semesterKe diambil dari entity Semester jika ada, fallback ke DTO
        Integer semesterKe = semesterEntity != null
                ? semesterEntity.getSemesterKe()
                : kelasDTO.getSemesterKe();

        if (semesterKe == null) {
            throw new BadRequestException("Semester ke harus diisi, baik via semesterId maupun semesterKe");
        }

        Kelas kelas = Kelas.builder()
                .namaKelas(kelasDTO.getNamaKelas())
                .semesterKe(semesterKe)
                .tahunAjaran(kelasDTO.getTahunAjaran())
                .kapasitas(kelasDTO.getKapasitas())
                .hari(kelasDTO.getHari())
                .jamMulai(kelasDTO.getJamMulai())
                .jamSelesai(kelasDTO.getJamSelesai())
                .ruangan(kelasDTO.getRuangan())
                .mataKuliah(mataKuliah)
                .dosen(dosen)
                .semesterEntity(semesterEntity)
                .build();

        return kelasRepository.save(kelas);
    }

    @Override
    public Kelas getKelasById(Long id) {
        return kelasRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with id: " + id));
    }

    @Override
    public List<Kelas> getAllKelas() {
        return kelasRepository.findAll();
    }

    @Override
    public List<Kelas> getKelasByDosen(Long dosenId) {
        return kelasRepository.findByDosenId(dosenId);
    }

    @Override
    public List<Kelas> getKelasByMataKuliah(Long mataKuliahId) {
        return kelasRepository.findByMataKuliahId(mataKuliahId);
    }

    @Override
    public List<Kelas> getKelasByTahunAjaran(String tahunAjaran) {
        return kelasRepository.findByTahunAjaran(tahunAjaran);
    }

    @Override
    public Kelas updateKelas(Long id, KelasDTO kelasDTO) {
        Kelas kelas = getKelasById(id);

        // Validasi: kelas tidak boleh diubah jika semester terkait sudah AKTIF/POST/SELESAI
        if (kelas.getSemesterEntity() != null) {
            SemesterStatus status = kelas.getSemesterEntity().getStatus();
            if (status == SemesterStatus.AKTIF
                    || status == SemesterStatus.POST_SEMESTER
                    || status == SemesterStatus.SELESAI) {
                throw new BadRequestException(
                    "Kelas tidak bisa diubah karena semester '"
                    + kelas.getSemesterEntity().getNamaSemester()
                    + "' sudah berstatus " + status
                );
            }
        }

        MataKuliah mataKuliah = mataKuliahRepository.findById(kelasDTO.getMataKuliahId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + kelasDTO.getMataKuliahId()));

        Dosen dosen = dosenRepository.findById(kelasDTO.getDosenId())
                .orElseThrow(() -> new ResourceNotFoundException("Lecturer not found with id: " + kelasDTO.getDosenId()));

        Semester semesterEntity = null;
        if (kelasDTO.getSemesterId() != null) {
            semesterEntity = semesterRepository.findById(kelasDTO.getSemesterId())
                    .orElseThrow(() -> new ResourceNotFoundException("Semester not found with id: " + kelasDTO.getSemesterId()));
        }

        Integer semesterKe = semesterEntity != null
                ? semesterEntity.getSemesterKe()
                : kelasDTO.getSemesterKe();

        if (semesterKe == null) {
            throw new BadRequestException("Semester ke harus diisi");
        }

        kelas.setNamaKelas(kelasDTO.getNamaKelas());
        kelas.setSemesterKe(semesterKe);
        kelas.setTahunAjaran(kelasDTO.getTahunAjaran());
        kelas.setKapasitas(kelasDTO.getKapasitas());
        kelas.setHari(kelasDTO.getHari());
        kelas.setJamMulai(kelasDTO.getJamMulai());
        kelas.setJamSelesai(kelasDTO.getJamSelesai());
        kelas.setRuangan(kelasDTO.getRuangan());
        kelas.setMataKuliah(mataKuliah);
        kelas.setDosen(dosen);
        kelas.setSemesterEntity(semesterEntity);

        return kelasRepository.save(kelas);
    }

    @Override
    public void deleteKelas(Long id) {
        Kelas kelas = getKelasById(id);

        // Validasi: kelas tidak boleh dihapus jika semester sudah AKTIF/POST/SELESAI
        if (kelas.getSemesterEntity() != null) {
            SemesterStatus status = kelas.getSemesterEntity().getStatus();
            if (status == SemesterStatus.AKTIF
                    || status == SemesterStatus.POST_SEMESTER
                    || status == SemesterStatus.SELESAI) {
                throw new BadRequestException(
                    "Kelas tidak bisa dihapus karena semester '"
                    + kelas.getSemesterEntity().getNamaSemester()
                    + "' sudah berstatus " + status
                );
            }
        }

        kelasRepository.delete(kelas);
    }
}
