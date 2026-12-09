package app.entities;

import jakarta.persistence.*;

@Entity
@Table(name = "store")
public class Store {

    @Id
    @Column(name = "store_id")
    private int store_id;

    public Store() {
    }

    public int getStore_id() {
        return store_id;
    }

    public void setStore_id(int store_id) {
        this.store_id = store_id;
    }
}