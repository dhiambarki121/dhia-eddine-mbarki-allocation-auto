package com.auto.allocation.repository;

import com.auto.allocation.model.User;
import com.auto.allocation.model.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Connexion et vérification de l'unicité de l'email (insensible à la casse)
    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    // Utile pour l'espace admin (ex: lister les utilisateurs ou retrouver les admins pour notification)
    List<User> findByRole(Role role);
}
