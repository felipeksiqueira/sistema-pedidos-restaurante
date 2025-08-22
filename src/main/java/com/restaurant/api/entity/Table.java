
package com.restaurant.api.entity;

import javax.persistence.*;

@Entity
@javax.persistence.Table(name = "tables")
public class Table {
    @Id
    private String id;
    
    @Column(unique = true)
    private Integer number;
    
    private String status;
    
    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public Integer getNumber() { return number; }
    public void setNumber(Integer number) { this.number = number; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
