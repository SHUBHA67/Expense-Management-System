package com.expense.repository;

import com.expense.entity.Budget;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BudgetRepository extends JpaRepository<Budget, Long> {

    @EntityGraph(attributePaths = "category")
    List<Budget> findByUserIdAndBudgetMonthOrderById(Long userId, LocalDate budgetMonth);

    Optional<Budget> findByIdAndUserId(Long id, Long userId);

    boolean existsByCategoryId(Long categoryId);

    @Query("""
            select count(b) > 0 from Budget b left join b.category c
            where b.user.id = :userId and b.budgetMonth = :month
              and ((:categoryId is null and c is null) or c.id = :categoryId)
              and (:excludeId is null or b.id <> :excludeId)
            """)
    boolean duplicate(@Param("userId") Long userId, @Param("categoryId") Long categoryId,
                      @Param("month") LocalDate month, @Param("excludeId") Long excludeId);
}
