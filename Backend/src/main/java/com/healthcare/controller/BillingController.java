package com.healthcare.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.entity.Billing;
import com.healthcare.service.BillingService;

@RestController
@RequestMapping("/billing")
@CrossOrigin(origins = "http://localhost:4200")
public class BillingController {

    @Autowired
    private BillingService billingService;

    @PostMapping
    public Billing saveBilling(@RequestBody Billing billing) {
        return billingService.saveBilling(billing);
    }

    @GetMapping
    public List<Billing> getAllBilling() {
        return billingService.getAllBilling();
    }

    @GetMapping("/{id}")
    public Billing getBillingById(@PathVariable Long id) {
        return billingService.getBillingById(id);
    }

    @PutMapping("/{id}")
    public Billing updateBilling(@PathVariable Long id,
                                 @RequestBody Billing billing) {
        return billingService.updateBilling(id, billing);
    }

    @DeleteMapping("/{id}")
    public String deleteBilling(@PathVariable Long id) {
        return billingService.deleteBilling(id);
    }
}