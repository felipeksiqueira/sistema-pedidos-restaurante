
package com.restaurant.api.controller;

import com.restaurant.api.entity.Table;
import com.restaurant.api.entity.MenuItem;
import com.restaurant.api.service.RestaurantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class RestaurantController {
    
    @Autowired
    private RestaurantService restaurantService;
    
    @GetMapping("/tables")
    public List<Table> getTables() {
        return restaurantService.getAllTables();
    }
    
    @GetMapping("/tables/number/{number}")
    public ResponseEntity<Table> getTableByNumber(@PathVariable Integer number) {
        Table table = restaurantService.getTableByNumber(number);
        return table != null ? ResponseEntity.ok(table) : ResponseEntity.notFound().build();
    }
    
    @GetMapping("/menu")
    public List<MenuItem> getMenuItems() {
        return restaurantService.getAllMenuItems();
    }
    
    @GetMapping("/menu/category/{category}")
    public List<MenuItem> getMenuItemsByCategory(@PathVariable String category) {
        return restaurantService.getMenuItemsByCategory(category);
    }
}
