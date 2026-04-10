package com.bank.service;

import com.bank.entity.Account;
import com.bank.entity.Customer;
import com.bank.repository.AccountRepository;
import com.bank.repository.CustomerRepository;
import com.bank.repository.TransactionRepository;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AccountService {

    private final AccountRepository repo;
    private final CustomerRepository customerRepo;
    private final TransactionRepository transactionRepo;

    public AccountService(
        AccountRepository repo,
        CustomerRepository customerRepo,
        TransactionRepository transactionRepo
    ) {
        this.repo = repo;
        this.customerRepo = customerRepo;
        this.transactionRepo = transactionRepo;
    }

    public Account create(Long customerId, String type) {
        Customer customer = customerRepo.findById(customerId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found: " + customerId));

        Account account = new Account();
        account.setAccountNumber(generateAccountNumber());
        account.setType(type);
        account.setBalance(0);
        account.setActive(true);
        account.setCustomer(customer);
        return repo.save(account);
    }

    public List<Account> getAll() {
        return repo.findAll();
    }

    public Account getById(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found: " + id));
    }

    public List<Account> getByCustomerId(Long customerId) {
        if (!customerRepo.existsById(customerId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found: " + customerId);
        }
        return repo.findByCustomerId(customerId);
    }

    public Account updateType(Long id, String type) {
        Account account = getById(id);
        account.setType(type);
        return repo.save(account);
    }

    public Account setActive(Long id, boolean active) {
        Account account = getById(id);
        account.setActive(active);
        return repo.save(account);
    }

    @Transactional
    public void delete(Long id) {
        Account account = getById(id);
        transactionRepo.deleteByAccountId(id);
        repo.delete(account);
    }

    private String generateAccountNumber() {
        for (int attempt = 0; attempt < 20; attempt++) {
            String accountNumber = String.valueOf(
                ThreadLocalRandom.current().nextLong(1_000_000_0000L, 10_000_000_0000L)
            );
            if (!repo.existsByAccountNumber(accountNumber)) {
                return accountNumber;
            }
        }

        throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to generate a unique account number");
    }
}
