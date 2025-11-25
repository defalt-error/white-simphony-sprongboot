package com.whitesymphony.app.product;

import jakarta.persistence.*;

@Entity
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String artist;
    private String type;
    private String genre;
    private int stock;
    private int price;

    public Product() {}

    public Product(String name, String artist, String type, String genre, int stock, int price) {
        this.name = name;
        this.artist = artist;
        this.type = type;
        this.genre = genre;
        this.stock = stock;
        this.price = price;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getArtist() { return artist; }
    public void setArtist(String artist) { this.artist = artist; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getGenre() { return genre; }
    public void setGenre(String genre) { this.genre = genre; }
    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }
    public int getPrice() { return price; }
    public void setPrice(int price) { this.price = price; }
}
