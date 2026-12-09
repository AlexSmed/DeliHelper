package app.dao;

import app.config.HibernateConfig;
import app.entities.Store;

public class StoreDAO {
    public boolean existsById(int id) {
        try (var em = HibernateConfig.getEntityManagerFactory().createEntityManager()) {
            return em.find(Store.class, id) != null;
        }
    }
}
