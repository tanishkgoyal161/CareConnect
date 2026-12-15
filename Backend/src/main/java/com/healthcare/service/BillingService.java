package com.healthcare.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.entity.Billing;
import com.healthcare.repository.BillingRepository;

@Service
public class BillingService {

    @Autowired
    private BillingRepository billingRepository;

    public Billing saveBilling(Billing billing) {
        return billingRepository.save(billing);
    }

    public List<Billing> getAllBilling() {
        return billingRepository.findAll();
    }

    public Billing getBillingById(Long id) {
        return billingRepository.findById(id).orElse(null);
    }

    public Billing updateBilling(Long id, Billing billing) {

        Billing existing = billingRepository.findById(id).orElse(null);

        if(existing != null) {

            existing.setBillDate(billing.getBillDate());
            existing.setConsultationFee(billing.getConsultationFee());
            existing.setMedicineFee(billing.getMedicineFee());
            existing.setTestFee(billing.getTestFee());
            existing.setTotalAmount(billing.getTotalAmount());
            existing.setPaymentStatus(billing.getPaymentStatus());

            return billingRepository.save(existing);
        }

        return null;
    }

    public String deleteBilling(Long id) {

        billingRepository.deleteById(id);

        return "Billing Deleted Successfully";
    }
}