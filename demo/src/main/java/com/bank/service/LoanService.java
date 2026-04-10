package com.bank.service;

import com.bank.dto.LoanApplicationRequest;
import com.bank.entity.Customer;
import com.bank.entity.Loan;
import com.bank.repository.AccountRepository;
import com.bank.repository.CustomerRepository;
import com.bank.repository.LoanRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LoanService {

    private final LoanRepository repo;
    private final CustomerRepository customerRepo;
    private final AccountRepository accountRepo;

    public LoanService(LoanRepository repo, CustomerRepository customerRepo, AccountRepository accountRepo) {
        this.repo = repo;
        this.customerRepo = customerRepo;
        this.accountRepo = accountRepo;
    }

    public Loan apply(LoanApplicationRequest request) {
        validateRequest(request);
        Customer customer = resolveCustomer(request.getCustomerReference());
        Loan loan = new Loan();
        loan.setId(null);
        loan.setAmount(request.getAmount());
        loan.setInterestRate(request.getInterestRate());
        loan.setTenure(request.getTenure());
        loan.setCustomer(customer);
        loan.setStatus("PENDING");
        return repo.save(loan);
    }

    public List<Loan> getAll() {
        return repo.findAll();
    }

    public Loan getById(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan not found: " + id));
    }

    public List<Loan> getByCustomerId(Long customerId) {
        if (!customerRepo.existsById(customerId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found: " + customerId);
        }
        return repo.findByCustomerId(customerId);
    }

    public Loan approve(Long id) {
        Loan loan = getById(id);
        loan.setStatus("APPROVED");
        return repo.save(loan);
    }

    public Loan reject(Long id) {
        Loan loan = getById(id);
        loan.setStatus("REJECTED");
        return repo.save(loan);
    }

    private void validateRequest(LoanApplicationRequest request) {
        if (request.getAmount() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loan amount must be greater than zero");
        }
        if (request.getInterestRate() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Interest rate must be greater than zero");
        }
        if (request.getTenure() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tenure must be greater than zero");
        }
        if (request.getCustomerReference() == null || request.getCustomerReference().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Customer ID or account number is required");
        }
    }

    private Customer resolveCustomer(String customerReference) {
        String normalizedReference = customerReference.trim();
        try {
            Long customerId = Long.valueOf(normalizedReference);
            return customerRepo.findById(customerId)
                .orElseGet(() -> accountRepo.findByAccountNumber(normalizedReference)
                    .map(account -> account.getCustomer())
                    .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer or account not found: " + customerReference
                    )));
        } catch (NumberFormatException ignored) {
            return accountRepo.findByAccountNumber(normalizedReference)
                .map(account -> account.getCustomer())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Customer or account not found: " + customerReference
                ));
        }
    }
}
