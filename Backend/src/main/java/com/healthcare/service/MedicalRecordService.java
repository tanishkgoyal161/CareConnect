package com.healthcare.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.entity.MedicalRecord;
import com.healthcare.repository.MedicalRecordRepository;

@Service
public class MedicalRecordService {

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;

    public MedicalRecord saveMedicalRecord(MedicalRecord medicalRecord) {
        return medicalRecordRepository.save(medicalRecord);
    }

    public List<MedicalRecord> getAllMedicalRecords() {
        return medicalRecordRepository.findAll();
    }

    public MedicalRecord getMedicalRecordById(Long id) {
        return medicalRecordRepository.findById(id).orElse(null);
    }

    public MedicalRecord updateMedicalRecord(Long id, MedicalRecord medicalRecord) {

        MedicalRecord existing = medicalRecordRepository.findById(id).orElse(null);

        if (existing != null) {
            existing.setDiagnosis(medicalRecord.getDiagnosis());
            existing.setAllergies(medicalRecord.getAllergies());
            existing.setTreatment(medicalRecord.getTreatment());
            existing.setNotes(medicalRecord.getNotes());

            return medicalRecordRepository.save(existing);
        }

        return null;
    }

    public String deleteMedicalRecord(Long id) {
        medicalRecordRepository.deleteById(id);
        return "Medical Record Deleted Successfully";
    }
}