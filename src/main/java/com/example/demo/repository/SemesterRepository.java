package com.example.demo.repository;

import com.example.demo.model.Semester;
import com.example.demo.model.SemesterStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SemesterRepository extends JpaRepository<Semester, Long> {

    Optional<Semester> findByStatus(SemesterStatus status);

    List<Semester> findByTahunAjaran(String tahunAjaran);

    // Cek apakah ada semester yang masih berjalan (PRE, AKTIF, atau POST)
    boolean existsByStatusIn(List<SemesterStatus> statuses);

    // Untuk get semester yang sedang "aktif" (bukan SELESAI)
    Optional<Semester> findFirstByStatusIn(List<SemesterStatus> statuses);
}
