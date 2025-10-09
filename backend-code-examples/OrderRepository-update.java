package likeUniquloWeb.repository;

import likeUniquloWeb.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    // Existing methods...

    // Thêm method này để tìm order theo orderNumber
    Optional<Order> findByOrderNumber(String orderNumber);
}
