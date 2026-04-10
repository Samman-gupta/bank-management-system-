package com.bank.service;

import com.bank.entity.Account;
import com.bank.entity.Transaction;
import com.bank.repository.AccountRepository;
import com.bank.repository.TransactionRepository;
import java.util.List;
import java.time.LocalDateTime;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TransactionService {

    private final AccountRepository accountRepo;
    private final TransactionRepository txRepo;

    public TransactionService(AccountRepository accountRepo, TransactionRepository txRepo) {
        this.accountRepo = accountRepo;
        this.txRepo = txRepo;
    }

    public List<Transaction> getAll() {
        return txRepo.findAll();
    }

    public Transaction getById(Long id) {
        return txRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction not found: " + id));
    }

    public List<Transaction> getByAccountId(Long accountId) {
        if (!accountRepo.existsById(accountId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found: " + accountId);
        }
        return txRepo.findByAccountIdOrderByDateDesc(accountId);
    }

    @Transactional
    public void delete(Long id) {
        Transaction transaction = getById(id);
        Account account = transaction.getAccount();

        switch (transaction.getType()) {
            case "DEPOSIT", "TRANSFER_CREDIT" -> account.setBalance(account.getBalance() - transaction.getAmount());
            case "WITHDRAW", "TRANSFER_DEBIT" -> account.setBalance(account.getBalance() + transaction.getAmount());
            default -> throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Unsupported transaction type for delete: " + transaction.getType()
            );
        }

        accountRepo.save(account);
        txRepo.delete(transaction);
    }

    @Transactional
    public Transaction deposit(String accountRef, double amt) {
        validateAmount(amt);
        Account acc = getAccount(accountRef);
        acc.setBalance(acc.getBalance() + amt);
        accountRepo.save(acc);
        return saveTransaction(acc, "DEPOSIT", amt);
    }

    @Transactional
    public Transaction withdraw(String accountRef, double amt) {
        validateAmount(amt);
        Account acc = getAccount(accountRef);
        if (acc.getBalance() < amt) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Insufficient balance");
        }

        acc.setBalance(acc.getBalance() - amt);
        accountRepo.save(acc);
        return saveTransaction(acc, "WITHDRAW", amt);
    }

    @Transactional
    public List<Transaction> transfer(String fromRef, String toRef, double amt) {
        validateAmount(amt);
        Account sender = getAccount(fromRef);
        Account receiver = getAccount(toRef);

        if (sender.getId().equals(receiver.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Source and destination accounts must differ");
        }

        if (sender.getBalance() < amt) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Insufficient balance");
        }

        sender.setBalance(sender.getBalance() - amt);
        receiver.setBalance(receiver.getBalance() + amt);
        accountRepo.save(sender);
        accountRepo.save(receiver);

        Transaction debit = saveTransaction(sender, "TRANSFER_DEBIT", amt);
        Transaction credit = saveTransaction(receiver, "TRANSFER_CREDIT", amt);
        return List.of(debit, credit);
    }

    private Account getAccount(String accountRef) {
        if (accountRef == null || accountRef.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Account reference is required");
        }

        String normalizedRef = accountRef.trim();
        try {
            Long id = Long.valueOf(normalizedRef);
            return accountRepo.findById(id)
                .orElseGet(() -> accountRepo.findByAccountNumber(normalizedRef)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found: " + accountRef)));
        } catch (NumberFormatException ignored) {
            return accountRepo.findByAccountNumber(normalizedRef)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found: " + accountRef));
        }
    }

    private void validateAmount(double amount) {
        if (amount <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Amount must be greater than zero");
        }
    }

    private Transaction saveTransaction(Account account, String type, double amount) {
        Transaction transaction = new Transaction();
        transaction.setType(type);
        transaction.setAmount(amount);
        transaction.setDate(LocalDateTime.now());
        transaction.setAccount(account);
        return txRepo.save(transaction);
    }
}
