package com.healthcare.service;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.entity.User;
import com.healthcare.repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository repository;

    public User register(User user) {
        return repository.save(user);
    }

    public String login(User user) {

        Optional<User> dbUser = repository.findByUsername(user.getUsername());

        if(dbUser.isPresent()) {

            if(dbUser.get().getPassword().equals(user.getPassword())) {

                return "Login Successful";

            }

        }

        return "Invalid Username or Password";

    }

}