package com.bank.service;

import com.bank.entity.Customer;
import com.bank.repository.AccountRepository;
import com.bank.repository.CustomerRepository;
import com.bank.repository.LoanRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CustomerService {

    private final CustomerRepository repo;
    private final AccountRepository accountRepo;
    private final LoanRepository loanRepo;

    public CustomerService(
        CustomerRepository repo,
        AccountRepository accountRepo,
        LoanRepository loanRepo
    ) {
        this.repo = repo;
        this.accountRepo = accountRepo;
        this.loanRepo = loanRepo;
    }

    public Customer save(Customer customer) {
        customer.setName(trim(customer.getName()));
        customer.setDob(trim(customer.getDob()));
        customer.setAddress(trim(customer.getAddress()));
        customer.setPhone(trim(customer.getPhone()));
        customer.setAadhaar(trim(customer.getAadhaar()));
        customer.setPan(trim(customer.getPan()));
        customer.setId(null);
        return repo.save(customer);
    }

    public Customer getById(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found: " + id));
    }

    public List<Customer> getAll() {
        return repo.findAll();
    }

    public Customer update(Long id, Customer customer) {
        Customer existing = getById(id);
        existing.setName(trim(customer.getName()));
        existing.setDob(trim(customer.getDob()));
        existing.setAddress(trim(customer.getAddress()));
        existing.setPhone(trim(customer.getPhone()));
        existing.setAadhaar(trim(customer.getAadhaar()));
        existing.setPan(trim(customer.getPan()));
        existing.setKycVerified(customer.isKycVerified());
        return repo.save(existing);
    }

    public void delete(Long id) {
        Customer customer = getById(id);
        if (accountRepo.existsByCustomerId(id)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Cannot delete customer with existing accounts. Delete or deactivate those accounts first."
            );
        }
        if (loanRepo.existsByCustomerId(id)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Cannot delete customer with existing loans."
            );
        }
        repo.delete(customer);
    }

    private String trim(String value) {
        return value == null ? null : value.trim();
    }
}
