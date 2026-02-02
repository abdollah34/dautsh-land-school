<?php
/**
 * User Model
 * Handles all user-related database operations
 */

class User {
    private $conn;
    private $table_name = "users";
    
    // User properties
    public $id;
    public $full_name;
    public $email;
    public $password;
    public $created_at;
    public $updated_at;
    public $last_login;
    
    public function __construct($db) {
        $this->conn = $db;
    }
    
    /**
     * Create new user
     */
    public function create() {
        $query = "INSERT INTO " . $this->table_name . "
                SET
                    full_name = :full_name,
                    email = :email,
                    password = :password,
                    created_at = NOW()";
        
        $stmt = $this->conn->prepare($query);
        
        // Bind values
        $stmt->bindParam(":full_name", $this->full_name);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":password", $this->password);
        
        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        
        return false;
    }
    
    /**
     * Check if email exists
     */
    public function emailExists() {
        $query = "SELECT id, full_name, email, password, created_at
                FROM " . $this->table_name . "
                WHERE email = :email
                LIMIT 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":email", $this->email);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($row) {
            $this->id = $row['id'];
            $this->full_name = $row['full_name'];
            $this->email = $row['email'];
            $this->password = $row['password'];
            $this->created_at = $row['created_at'];
            return true;
        }
        
        return false;
    }
    
    /**
     * Get user by ID
     */
    public function getById() {
        $query = "SELECT id, full_name, email, created_at, updated_at, last_login
                FROM " . $this->table_name . "
                WHERE id = :id
                LIMIT 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($row) {
            $this->full_name = $row['full_name'];
            $this->email = $row['email'];
            $this->created_at = $row['created_at'];
            $this->updated_at = $row['updated_at'];
            $this->last_login = $row['last_login'];
            return true;
        }
        
        return false;
    }
    
    /**
     * Update last login time
     */
    public function updateLastLogin() {
        $query = "UPDATE " . $this->table_name . "
                SET last_login = NOW()
                WHERE id = :id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);
        
        return $stmt->execute();
    }
    
    /**
     * Update user profile
     */
    public function update() {
        $query = "UPDATE " . $this->table_name . "
                SET
                    full_name = :full_name,
                    email = :email,
                    updated_at = NOW()
                WHERE id = :id";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(":full_name", $this->full_name);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":id", $this->id);
        
        return $stmt->execute();
    }
}
?>
