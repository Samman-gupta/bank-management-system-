package com.bank.controller;

import com.bank.entity.Account;
import com.bank.service.AccountService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/accounts")
public class AccountController {

    private final AccountService service;

    public AccountController(AccountService service) {
        this.service = service;
    }

    @GetMapping
    public List<Account> getAll(@RequestParam(required = false) Long customerId) {
        return customerId == null ? service.getAll() : service.getByCustomerId(customerId);
    }

    @PostMapping
    public ResponseEntity<Account> create(@RequestParam Long customerId, @RequestParam String type) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(customerId, type));
    }

    @GetMapping("/{id}")
    public Account getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PatchMapping("/{id}/type")
    public Account updateType(@PathVariable Long id, @RequestParam String type) {
        return service.updateType(id, type);
    }

    @PatchMapping("/{id}/activate")
    public Account activate(@PathVariable Long id) {
        return service.setActive(id, true);
    }

    @PatchMapping("/{id}/deactivate")
    public Account deactivate(@PathVariable Long id) {
        return service.setActive(id, false);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
