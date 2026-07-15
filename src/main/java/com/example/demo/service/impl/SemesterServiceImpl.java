package com.example.demo.service.impl;

import com.example.demo.dto.SemesterDTO;
import com.example.demo.dto.TransisiSemesterDTO;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.model.Semester;
import com.example.demo.model.SemesterStatus;
import com.example.demo.repository.SemesterRepository;
import com.example.demo.service.SemesterService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SemesterServiceImpl implements SemesterService {

    private final SemesterRepository semesterRepository;

    // Urutan transisi yang valid: PRE → AKTIF → POST → SELESAI
    private static final Map<SemesterStatus, SemesterStatus> VALID_TRANSITIONS = Map.of(
        SemesterStatus.PRE_SEMESTER,  SemesterStatus.AKTIF,
        SemesterStatus.AKTIF,         SemesterStatus.POST_SEMESTER,
        SemesterStatus.POST_SEMESTER, SemesterStatus.SELESAI
    );

    private static final List<SemesterStatus> STATUS_BERJALAN = List.of(
        SemesterStatus.PRE_SEMESTER,
        SemesterStatus.AKTIF,
        SemesterStatus.POST_SEMESTER
    );

    @Override
    public Semester createSemester(SemesterDTO dto) {
        // Hanya satu semester yang boleh "berjalan" di waktu yang sama
        if (semesterRepository.existsByStatusIn(STATUS_BERJALAN)) {
            throw new BadRequestException(
                "Terdapat semester yang masih berjalan. Selesaikan semester tersebut (SELESAI) sebelum membuat semester baru."
            );
        }

        Semester semester = Semester.builder()
                .namaSemester(dto.getNamaSemester())
                .tahunAjaran(dto.getTahunAjaran())
                .semesterKe(dto.getSemesterKe())
                .status(SemesterStatus.PRE_SEMESTER)
                .tanggalMulai(dto.getTanggalMulai())
                .tanggalSelesai(dto.getTanggalSelesai())
                .build();

        return semesterRepository.save(semester);
    }

    @Override
    public Semester getSemesterById(Long id) {
        return semesterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Semester not found with id: " + id));
    }

    @Override
    public List<Semester> getAllSemester() {
        return semesterRepository.findAll();
    }

    @Override
    public Semester getSemesterAktif() {
        return semesterRepository.findFirstByStatusIn(STATUS_BERJALAN)
                .orElseThrow(() -> new ResourceNotFoundException("Tidak ada semester yang sedang berjalan."));
    }

    @Override
    public Semester transisiStatus(Long id, TransisiSemesterDTO dto) {
        Semester semester = getSemesterById(id);
        SemesterStatus statusSaatIni = semester.getStatus();
        SemesterStatus statusTarget = dto.getStatus();

        // Validasi: status harus maju sesuai urutan
        SemesterStatus statusSelanjutnya = VALID_TRANSITIONS.get(statusSaatIni);

        if (statusSaatIni == SemesterStatus.SELESAI) {
            throw new BadRequestException("Semester sudah SELESAI dan tidak bisa diubah lagi.");
        }

        if (statusSelanjutnya == null || !statusSelanjutnya.equals(statusTarget)) {
            throw new BadRequestException(
                "Transisi tidak valid. Status saat ini: " + statusSaatIni
                + ". Status berikutnya yang diizinkan: " + statusSelanjutnya
            );
        }

        semester.setStatus(statusTarget);
        return semesterRepository.save(semester);
    }

    @Override
    public void deleteSemester(Long id) {
        Semester semester = getSemesterById(id);
        if (semester.getStatus() != SemesterStatus.PRE_SEMESTER) {
            throw new BadRequestException(
                "Semester hanya bisa dihapus saat masih berstatus PRE_SEMESTER. Status saat ini: " + semester.getStatus()
            );
        }
        semesterRepository.delete(semester);
    }
}
