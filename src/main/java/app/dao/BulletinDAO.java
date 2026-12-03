package app.dao;

import app.config.HibernateConfig;
import app.entities.Bulletin;
import app.entities.Products;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;

import java.util.List;

public class BulletinDAO {

    private final EntityManagerFactory emf;

    public BulletinDAO(EntityManagerFactory emf) {
        this.emf = emf;
    }

    public Bulletin save(Bulletin bulletin)
    {
        EntityManager em = emf.createEntityManager();
        em.getTransaction().begin();
        em.persist(bulletin);
        em.getTransaction().commit();
        em.close();
        return bulletin;
    }

    public Bulletin getById(Long id) {
        try (EntityManager em = emf.createEntityManager()) {
            return em.find(Bulletin.class, id);
        }
    }

    public List<Bulletin> getAllByStoreId(int storeId) {
        try (EntityManager em = emf.createEntityManager()) {
            return em.createQuery(
                    "SELECT b FROM Bulletin b WHERE b.store_id = :storeId",
                    Bulletin.class
            ).setParameter("storeId", storeId).getResultList();
        }
    }

    public Bulletin getByIdAndStoreId(long id, int storeId) {
        try (EntityManager em = emf.createEntityManager()) {
            return em.createQuery(
                    "SELECT b FROM Bulletin b WHERE b.id = :id AND b.store_id = :storeId",
                    Bulletin.class
            ).setParameter("id", id)
             .setParameter("storeId", storeId)
             .getResultStream().findFirst().orElse(null);
        }
    }

    public boolean deleteByIdAndStoreId(long id, int storeId) {
        try (EntityManager em = emf.createEntityManager()) {
            em.getTransaction().begin();
            int deleted = em.createQuery(
                    "DELETE FROM Bulletin b WHERE b.id = :id AND b.store_id = :storeId"
            ).setParameter("id", id)
             .setParameter("storeId", storeId)
             .executeUpdate();
            em.getTransaction().commit();
            return deleted > 0;
        }
    }

    public List<Bulletin> getAll() {
        try (EntityManager em = emf.createEntityManager()) {
            return em.createQuery(
                    "SELECT b FROM Bulletin b",
                    Bulletin.class
            ).getResultList();
        }
    }

    public Bulletin findByTitle(String title)
    {
        EntityManager em = emf.createEntityManager();
        Bulletin foundBulletin = em.find(Bulletin.class, title);
        em.close();
        return foundBulletin;
    }

    public Bulletin update(Bulletin bulletin)
    {
        EntityManager em = emf.createEntityManager();
        em.getTransaction().begin();
        Bulletin updatedBulletin = em.merge(bulletin);
        em.getTransaction().commit();
        em.close();
        return updatedBulletin;
    }


    public void delete(long id) {
        try (EntityManager em = emf.createEntityManager()) {
            em.getTransaction().begin();

            Bulletin product = em.find(Bulletin.class, id);

            if (product != null) {
                em.remove(product);
            }

            em.getTransaction().commit();
        }
    }


    public void close()
    {
        emf.close();
    }
}


