package com.example.demo.repository;

import com.example.demo.model.RegistrasiMK;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RegistrasiMKRepository extends JpaRepository<RegistrasiMK, Long> {
    List<RegistrasiMK> findByMahasiswaId(Long mahasiswaId);
    List<RegistrasiMK> findByKelasId(Long kelasId);
    boolean existsByMahasiswaIdAndKelasId(Long mahasiswaId, Long kelasId);
    Optional<RegistrasiMK> findByMahasiswaIdAndKelasId(Long mahasiswaId, Long kelasId);
    List<RegistrasiMK> findByKelasDosenId(Long dosenId);

    // Fitur 2: Kuota - hitung jumlah mahasiswa terdaftar di kelas
    long countByKelasId(Long kelasId);

    // Fitur 1: IPK/IPS - ambil semua registrasi mahasiswa yang sudah ada nilai
    List<RegistrasiMK> findByMahasiswaIdAndNilaiIsNotNull(Long mahasiswaId);

    // Fitur 1: IPK/IPS — filter per semester entity (untuk IPK per-semester dengan lifecycle)
    List<RegistrasiMK> findByMahasiswaIdAndKelasHari(Long mahasiswaId, com.example.demo.model.Hari hari);

    // Filter registrasi berdasarkan semester entity
    List<RegistrasiMK> findByKelas_SemesterEntityId(Long semesterId);
}

