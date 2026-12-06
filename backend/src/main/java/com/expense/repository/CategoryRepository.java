package com.expense.repository;

import com.expense.entity.Category;
import com.expense.entity.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    /** Predefined categories plus this user's own. */
    @Query("""
            select c from Category c left join c.user u
            where (u is null or u.id = :userId) and (:type is null or c.type = :type)
            order by c.type, c.name
            """)
    List<Category> findVisible(@Param("userId") Long userId, @Param("type") TransactionType type);

    @Query("select c from Category c left join c.user u where c.id = :id and (u is null or u.id = :userId)")
    Optional<Category> findVisibleById(@Param("id") Long id, @Param("userId") Long userId);

    @Query("""
            select count(c) > 0 from Category c left join c.user u
            where (u is null or u.id = :userId) and c.type = :type and lower(c.name) = lower(:name)
              and (:excludeId is null or c.id <> :excludeId)
            """)
    boolean nameTaken(@Param("userId") Long userId, @Param("type") TransactionType type,
                      @Param("name") String name, @Param("excludeId") Long excludeId);
}
