package com.ecomm.ecomm.entity;

import com.ecomm.ecomm.enums.UserRole;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)

    private Long id;

    private String email;

    private String name;

    private String password;

    private UserRole userRole;

    @Lob
    @Column(columnDefinition = "longblob")
    private byte[] img;

}
