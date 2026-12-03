package app.dao;

import app.config.HibernateConfig;
import app.entities.Products;
import app.entities.Routines;
import app.entities.Routines;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;

import java.util.List;

public class RoutinesDAO {
    private final EntityManagerFactory emf;

    public RoutinesDAO(EntityManagerFactory emf) {
        this.emf = emf;
    }


    public Routines save(Routines routines)
    {
        EntityManager em = emf.createEntityManager();
        em.getTransaction().begin();
        em.persist(routines);
        em.getTransaction().commit();
        em.close();
        return routines;
    }
    public List<Routines> getAllByStoreId(int storeId) {
        try (EntityManager em = emf.createEntityManager()) {
            return em.createQuery(
                    "SELECT r FROM Routines r WHERE r.store_id = :storeId",
                    Routines.class
            ).setParameter("storeId", storeId).getResultList();
        }
    }

    public Routines getByIdAndStoreId(long id, int storeId) {
        try (EntityManager em = emf.createEntityManager()) {
            return em.createQuery(
                    "SELECT r FROM Routines r WHERE r.id = :id AND r.store_id = :storeId",
                    Routines.class
            ).setParameter("id", id)
             .setParameter("storeId", storeId)
             .getResultStream().findFirst().orElse(null);
        }
    }

    public boolean deleteByIdAndStoreId(long id, int storeId) {
        try (EntityManager em = emf.createEntityManager()) {
            em.getTransaction().begin();
            int deleted = em.createQuery(
                    "DELETE FROM Routines r WHERE r.id = :id AND r.store_id = :storeId"
            ).setParameter("id", id)
             .setParameter("storeId", storeId)
             .executeUpdate();
            em.getTransaction().commit();
            return deleted > 0;
        }
    }

    public List<Routines> getAll() {
        try (EntityManager em = emf.createEntityManager()) {
            return em.createQuery(
                    "SELECT r FROM Routines r",
                    Routines.class
            ).getResultList();
        }
    }

    public void delete(long id) {
        try (EntityManager em = emf.createEntityManager()) {
            em.getTransaction().begin();

            Routines routines = em.find(Routines.class, id);

            if (routines != null) {
                em.remove(routines);
            }

            em.getTransaction().commit();
        }
    }

    public Routines update(Routines Routines)
    {
        EntityManager em = emf.createEntityManager();
        em.getTransaction().begin();
        Routines updatedRoutines = em.merge(Routines);
        em.getTransaction().commit();
        em.close();
        return updatedRoutines;
    }

    public Routines getById(Long id) {
        try (EntityManager em = emf.createEntityManager()) {
            return em.find(Routines.class, id);
        }
    }
}
