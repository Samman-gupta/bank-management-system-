package com.bank.controller;

import com.bank.entity.Transaction;
import com.bank.service.TransactionService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/transactions")
public class TransactionController {

    private final TransactionService service;

    public TransactionController(TransactionService service) {
        this.service = service;
    }

    @GetMapping
    public List<Transaction> getAll(@RequestParam(required = false) Long accountId) {
        return accountId == null ? service.getAll() : service.getByAccountId(accountId);
    }

    @GetMapping("/{id}")
    public Transaction getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/deposit")
    public Transaction deposit(@RequestParam("account") String accountRef, @RequestParam double amt) {
        return service.deposit(accountRef, amt);
    }

    @PostMapping("/withdraw")
    public Transaction withdraw(@RequestParam("account") String accountRef, @RequestParam double amt) {
        return service.withdraw(accountRef, amt);
    }

    @PostMapping("/transfer")
    public List<Transaction> transfer(
        @RequestParam("fromAccount") String fromRef,
        @RequestParam("toAccount") String toRef,
        @RequestParam double amt
    ) {
        return service.transfer(fromRef, toRef, amt);
    }
}
