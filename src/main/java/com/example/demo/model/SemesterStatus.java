package com.example.demo.model;

public enum SemesterStatus {
    PRE_SEMESTER,   // Registrasi MK dibuka, penyusunan kelas
    AKTIF,          // Semester berjalan, registrasi dikunci
    POST_SEMESTER,  // Semester selesai, input nilai dibuka
    SELESAI         // Nilai ter-lock, semester selesai total
}
