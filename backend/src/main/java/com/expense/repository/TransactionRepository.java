package com.expense.repository;

import com.expense.dto.CategoryTotal;
import com.expense.dto.MonthTypeTotal;
import com.expense.entity.Category;
import com.expense.entity.Transaction;
import com.expense.entity.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/** Every query filters by user id, so one user can never read another's data. */
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    boolean existsByCategoryId(Long categoryId);

    @EntityGraph(attributePaths = "category")
    List<Transaction> findTop5ByUserIdOrderByTransactionDateDescIdDesc(Long userId);

    @EntityGraph(attributePaths = "category")
    @Query("""
            select t from Transaction t
            where t.user.id = :userId
              and (:type is null or t.transactionType = :type)
              and (:categoryId is null or t.category.id = :categoryId)
              and (:from is null or t.transactionDate >= :from)
              and (:to is null or t.transactionDate <= :to)
              and (:minAmount is null or t.amount >= :minAmount)
              and (:maxAmount is null or t.amount <= :maxAmount)
              and (:search is null
                   or lower(t.description) like lower(concat('%', :search, '%'))
                   or lower(t.category.name) like lower(concat('%', :search, '%')))
            """)
    Page<Transaction> search(@Param("userId") Long userId, @Param("type") TransactionType type,
                             @Param("categoryId") Long categoryId, @Param("from") LocalDate from,
                             @Param("to") LocalDate to, @Param("minAmount") BigDecimal minAmount,
                             @Param("maxAmount") BigDecimal maxAmount, @Param("search") String search,
                             Pageable pageable);

    @Query("""
            select coalesce(sum(t.amount), 0) from Transaction t
            where t.user.id = :userId and t.transactionType = :type
              and (:from is null or t.transactionDate >= :from)
              and (:to is null or t.transactionDate <= :to)
            """)
    BigDecimal total(@Param("userId") Long userId, @Param("type") TransactionType type,
                     @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("""
            select new com.expense.dto.CategoryTotal(c.id, c.name, sum(t.amount))
            from Transaction t join t.category c
            where t.user.id = :userId and t.transactionType = com.expense.entity.TransactionType.EXPENSE
              and t.transactionDate between :from and :to
            group by c.id, c.name
            order by sum(t.amount) desc
            """)
    List<CategoryTotal> expenseByCategory(@Param("userId") Long userId,
                                          @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("""
            select new com.expense.dto.MonthTypeTotal(
                year(t.transactionDate), month(t.transactionDate), t.transactionType, sum(t.amount))
            from Transaction t
            where t.user.id = :userId and t.transactionDate between :from and :to
            group by year(t.transactionDate), month(t.transactionDate), t.transactionType
            """)
    List<MonthTypeTotal> monthlyTotals(@Param("userId") Long userId,
                                       @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update Transaction t set t.category = :target where t.category.id = :sourceId and t.user.id = :userId")
    int reassignCategory(@Param("userId") Long userId, @Param("sourceId") Long sourceId,
                         @Param("target") Category target);
}
