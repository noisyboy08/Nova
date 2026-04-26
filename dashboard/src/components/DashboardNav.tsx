import React from 'react';
import styles from './DashboardNav.module.css';

interface DashboardNavProps {
  currentPage?: string;
}

export default function DashboardNav({ currentPage = 'overview' }: DashboardNavProps) {
  return (
    <div className={styles.navHeader}>
      <div className={styles.navContainer}>
        <div className={styles.navBrand}>
          <span className={styles.logo}>⚡</span>
          <h2>ClawReview</h2>
        </div>
        <div className={styles.navLinks}>
          <a 
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.navLink}
            title="Go to Landing Page"
          >
            🏠 Home
          </a>
          <a 
            href="#overview"
            className={`${styles.navLink} ${currentPage === 'overview' ? styles.active : ''}`}
          >
            Overview
          </a>
          <a 
            href="#reviews"
            className={`${styles.navLink} ${currentPage === 'reviews' ? styles.active : ''}`}
          >
            Reviews
          </a>
          <a 
            href="#leaderboard"
            className={`${styles.navLink} ${currentPage === 'leaderboard' ? styles.active : ''}`}
          >
            Leaderboard
          </a>
          <a 
            href="/health"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.navLink}
            title="Backend Health Status"
          >
            🔧 API
          </a>
        </div>
      </div>
    </div>
  );
}
