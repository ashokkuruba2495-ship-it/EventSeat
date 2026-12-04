
package com.eventseat.repository;

import com.eventseat.entity.SeatHold;
import com.eventseat.enums.HoldStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Lock;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SeatHoldRepository
        extends JpaRepository<SeatHold, Long> {

    List<SeatHold> findByStatusAndExpiresAtBefore(
        HoldStatus status,
        LocalDateTime time
    );

    @Modifying
    @Query("""
        UPDATE SeatHold h
        SET h.status = com.eventseat.enums.HoldStatus.EXPIRED
        WHERE h.id = :id
        AND h.status = com.eventseat.enums.HoldStatus.ACTIVE
        AND h.expiresAt <= :now
        """)
    int markExpired(
        @Param("id") Long id,
        @Param("now") LocalDateTime now
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT h FROM SeatHold h
        WHERE h.id = :holdId AND h.user.id = :userId
        """)
    Optional<SeatHold> findByIdAndUserIdForUpdate(
        @Param("holdId") Long holdId,
        @Param("userId") Long userId
    );
}
