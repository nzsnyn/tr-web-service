package com.example.demo.repository;

import com.example.demo.model.Hari;
import com.example.demo.model.Kelas;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface KelasRepository extends JpaRepository<Kelas, Long> {
    List<Kelas> findByDosenId(Long dosenId);
    List<Kelas> findByMataKuliahId(Long mataKuliahId);
    List<Kelas> findByTahunAjaran(String tahunAjaran);

    // Fitur 4: Deteksi bentrok untuk dosen
    List<Kelas> findByDosenIdAndHari(Long dosenId, Hari hari);

    // Semester lifecycle: ambil semua kelas dalam satu semester
    List<Kelas> findBySemesterEntityId(Long semesterId);
}

