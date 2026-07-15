package com.example.demo.service;

import com.example.demo.dto.SemesterDTO;
import com.example.demo.dto.TransisiSemesterDTO;
import com.example.demo.model.Semester;
import java.util.List;

public interface SemesterService {
    Semester createSemester(SemesterDTO semesterDTO);
    Semester getSemesterById(Long id);
    List<Semester> getAllSemester();
    Semester getSemesterAktif();
    Semester transisiStatus(Long id, TransisiSemesterDTO dto);
    void deleteSemester(Long id);
}
