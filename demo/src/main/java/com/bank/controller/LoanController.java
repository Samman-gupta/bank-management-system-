package com.bank.controller;

import com.bank.dto.LoanApplicationRequest;
import com.bank.entity.Loan;
import com.bank.service.LoanService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/loans")
public class LoanController {

    private final LoanService service;

    public LoanController(LoanService service) {
        this.service = service;
    }

    @GetMapping
    public List<Loan> getAll(@RequestParam(required = false) Long customerId) {
        return customerId == null ? service.getAll() : service.getByCustomerId(customerId);
    }

    @PostMapping
    public ResponseEntity<Loan> apply(@RequestBody LoanApplicationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.apply(request));
    }

    @GetMapping("/{id}")
    public Loan getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping("/approve/{id}")
    public Loan approve(@PathVariable Long id) {
        return service.approve(id);
    }

    @PostMapping("/reject/{id}")
    public Loan reject(@PathVariable Long id) {
        return service.reject(id);
    }
}
