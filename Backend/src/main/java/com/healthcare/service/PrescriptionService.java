package com.healthcare.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.entity.Prescription;
import com.healthcare.repository.PrescriptionRepository;

@Service
public class PrescriptionService {

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    public Prescription savePrescription(Prescription prescription) {
        return prescriptionRepository.save(prescription);
    }

    public List<Prescription> getAllPrescriptions() {
        return prescriptionRepository.findAll();
    }

    public Prescription getPrescriptionById(Long id) {
        return prescriptionRepository.findById(id).orElse(null);
    }

    public Prescription updatePrescription(Long id, Prescription prescription) {

        Prescription existingPrescription =
                prescriptionRepository.findById(id).orElse(null);

        if (existingPrescription != null) {

            existingPrescription.setMedicineName(prescription.getMedicineName());
            existingPrescription.setDosage(prescription.getDosage());
            existingPrescription.setFrequency(prescription.getFrequency());
            existingPrescription.setDuration(prescription.getDuration());
            existingPrescription.setInstructions(prescription.getInstructions());

            return prescriptionRepository.save(existingPrescription);
        }

        return null;
    }

    public String deletePrescription(Long id) {

        prescriptionRepository.deleteById(id);

        return "Prescription Deleted Successfully";
    }

}