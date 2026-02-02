/**
 * Course Search System
 * Real-time search functionality for courses
 */

class CourseSearch {
    constructor() {
        this.searchInput = null;
        this.searchResults = null;
        this.searchTimeout = null;
        this.isSearching = false;
        this.currentQuery = '';
        
        this.init();
    }

    init() {
        this.findSearchElements();
        if (this.searchInput) {
            this.setupEventListeners();
            this.createSearchResultsContainer();
        }
    }

    findSearchElements() {
        // Try to find search input with different possible IDs/classes
        this.searchInput = document.querySelector('#searchInput') || 
                          document.querySelector('.search-box input') ||
                          document.querySelector('input[placeholder*="Search courses"]');
                          
        if (!this.searchInput) {
            console.log('No search input found on this page');
            return;
        }
        
        console.log('Search input found:', this.searchInput);
    }

    setupEventListeners() {
        // Real-time search as user types
        this.searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            this.handleSearch(query);
        });

        // Handle enter key
        this.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = e.target.value.trim();
                if (query) {
                    this.performSearch(query);
                }
            }
        });

        // Handle focus/blur for showing/hiding results
        this.searchInput.addEventListener('focus', () => {
            if (this.searchResults && this.currentQuery) {
                this.searchResults.style.display = 'block';
            }
        });

        // Hide results when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                this.hideResults();
            }
        });
    }

    createSearchResultsContainer() {
        // Create search results container
        this.searchResults = document.createElement('div');
        this.searchResults.className = 'search-results';
        this.searchResults.style.display = 'none';
        
        // Find the search box container
        const searchBox = this.searchInput.closest('.search-box');
        if (searchBox) {
            searchBox.style.position = 'relative';
            searchBox.classList.add('search-container');
            searchBox.appendChild(this.searchResults);
        }
    }

    handleSearch(query) {
        // Clear previous timeout
        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
        }

        // If query is empty, hide results
        if (!query) {
            this.hideResults();
            this.currentQuery = '';
            return;
        }

        // Debounce search requests
        this.searchTimeout = setTimeout(() => {
            this.performSearch(query);
        }, 300);
    }

    async performSearch(query) {
        if (this.isSearching || query === this.currentQuery) {
            return;
        }

        this.currentQuery = query;
        this.isSearching = true;
        this.showLoading();

        try {
            const response = await fetch(`http://localhost:8000/backend/api/courses/search.php?q=${encodeURIComponent(query)}&limit=8`);
            const data = await response.json();

            if (data.success) {
                this.displayResults(data);
            } else {
                this.showError(data.message || 'Search failed');
            }
        } catch (error) {
            console.error('Search error:', error);
            this.showError('Search unavailable. Please try again later.');
        } finally {
            this.isSearching = false;
        }
    }

    showLoading() {
        if (!this.searchResults) return;
        
        this.searchResults.innerHTML = `
            <div class="search-loading">
                <i class="fas fa-spinner fa-spin"></i>
                <span>Searching courses...</span>
            </div>
        `;
        this.searchResults.style.display = 'block';
    }

    displayResults(data) {
        if (!this.searchResults) return;

        const { results, total_results, suggestions, query, search_time } = data;

        if (results.length === 0) {
            this.showNoResults(query, suggestions);
            return;
        }

        let html = `
            <div class="search-header">
                <span class="search-info">Found ${total_results} courses</span>
                <span class="search-time">${search_time}</span>
            </div>
            <div class="search-items">
        `;

        results.forEach(course => {
            html += `
                <div class="search-item" onclick="window.location.href='../courses/course-detail.html?id=${course.id}'">
                    <div class="search-item-content">
                        <div class="search-item-header">
                            <h4 class="search-item-title">${course.highlighted_title || course.title}</h4>
                            <span class="search-item-level">${course.level}</span>
                        </div>
                        <p class="search-item-description">${this.truncateText(course.description, 80)}</p>
                        <div class="search-item-meta">
                            <span class="search-item-rating">
                                <i class="fas fa-star"></i> ${course.rating}
                            </span>
                            <span class="search-item-students">
                                <i class="fas fa-users"></i> ${course.students_count}
                            </span>
                            <span class="search-item-duration">
                                <i class="fas fa-clock"></i> ${course.duration_weeks} weeks
                            </span>
                            <span class="search-item-price">
                                ${course.price > 0 ? '$' + course.price : 'Free'}
                            </span>
                        </div>
                    </div>
                </div>
            `;
        });

        html += `
            </div>
            <div class="search-footer">
                <a href="../courses/browse.html?search=${encodeURIComponent(query)}" class="search-view-all">
                    View all results <i class="fas fa-arrow-right"></i>
                </a>
            </div>
        `;

        this.searchResults.innerHTML = html;
        this.searchResults.style.display = 'block';
    }

    showNoResults(query, suggestions) {
        let html = `
            <div class="search-no-results">
                <div class="no-results-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h4>No courses found for "${query}"</h4>
                <p>Try adjusting your search terms</p>
        `;

        if (suggestions.length > 0) {
            html += `
                <div class="search-suggestions">
                    <p>Did you mean:</p>
                    <div class="suggestion-tags">
                        ${suggestions.map(suggestion => 
                            `<span class="suggestion-tag" onclick="document.querySelector('.search-box input').value='${suggestion}'; window.courseSearch.performSearch('${suggestion}')">${suggestion}</span>`
                        ).join('')}
                    </div>
                </div>
            `;
        }

        html += `</div>`;
        
        this.searchResults.innerHTML = html;
        this.searchResults.style.display = 'block';
    }

    showError(message) {
        if (!this.searchResults) return;
        
        this.searchResults.innerHTML = `
            <div class="search-error">
                <i class="fas fa-exclamation-triangle"></i>
                <span>${message}</span>
            </div>
        `;
        this.searchResults.style.display = 'block';
    }

    hideResults() {
        if (this.searchResults) {
            this.searchResults.style.display = 'none';
        }
    }

    truncateText(text, length) {
        if (text.length <= length) return text;
        return text.substring(0, length) + '...';
    }

    // Public method to clear search
    clearSearch() {
        if (this.searchInput) {
            this.searchInput.value = '';
            this.hideResults();
            this.currentQuery = '';
        }
    }
}

// Initialize search system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.courseSearch === 'undefined') {
        window.courseSearch = new CourseSearch();
    }
});

// Make search available globally
window.CourseSearch = CourseSearch;