
package com.restaurant.api.service;

import com.restaurant.api.entity.Table;
import com.restaurant.api.entity.MenuItem;
import org.springframework.stereotype.Service;
import javax.annotation.PostConstruct;
import java.math.BigDecimal;
import java.util.*;

@Service
public class RestaurantService {
    private List<Table> tables = new ArrayList<>();
    private List<MenuItem> menuItems = new ArrayList<>();
    
    @PostConstruct
    public void init() {
        // Initialize tables
        for (int i = 1; i <= 20; i++) {
            Table table = new Table();
            table.setId(UUID.randomUUID().toString());
            table.setNumber(i);
            table.setStatus("disponível");
            tables.add(table);
        }
        
        // Initialize menu items
        MenuItem item1 = new MenuItem();
        item1.setId(UUID.randomUUID().toString());
        item1.setName("Hambúrguer Artesanal");
        item1.setDescription("Hambúrguer 180g com queijo, alface, tomate e molho especial");
        item1.setPrice(new BigDecimal("32.90"));
        item1.setCategory("pratos-principais");
        item1.setImageUrl("https://images.unsplash.com/photo-1568901346375-23c9450c58cd");
        menuItems.add(item1);
    }
    
    public List<Table> getAllTables() {
        return tables;
    }
    
    public Table getTableByNumber(Integer number) {
        return tables.stream()
                .filter(table -> table.getNumber().equals(number))
                .findFirst()
                .orElse(null);
    }
    
    public List<MenuItem> getAllMenuItems() {
        return menuItems;
    }
    
    public List<MenuItem> getMenuItemsByCategory(String category) {
        return menuItems.stream()
                .filter(item -> item.getCategory().equals(category))
                .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
    }
}
