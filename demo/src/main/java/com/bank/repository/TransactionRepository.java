package com.bank.repository;

import com.bank.entity.Transaction;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByAccountIdOrderByDateDesc(Long accountId);
    boolean existsByAccountId(Long accountId);
    void deleteByAccountId(Long accountId);
}
