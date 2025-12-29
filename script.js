// ===== COURSE TRACKER APPLICATION =====
// This application manages a list of online courses using localStorage for persistence

// Global state
let courses = [];

// DOM Elements
const courseForm = document.getElementById('courseForm');
const coursesList = document.getElementById('coursesList');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const filterStatus = document.getElementById('filterStatus');
const filterPlatform = document.getElementById('filterPlatform');

// ===== INITIALIZATION =====
// Load courses from localStorage when the page loads
function init() {
    loadCourses();
    renderCourses();
    attachEventListeners();
}

// ===== EVENT LISTENERS =====
function attachEventListeners() {
    // Form submission
    courseForm.addEventListener('submit', handleFormSubmit);
    
    // Search and filter
    searchInput.addEventListener('input', handleSearchAndFilter);
    filterStatus.addEventListener('change', handleSearchAndFilter);
    filterPlatform.addEventListener('change', handleSearchAndFilter);
}

// ===== COURSE MANAGEMENT =====
// Handle form submission to add a new course
function handleFormSubmit(e) {
    e.preventDefault();
    
    // Get form values
    const course = {
        id: generateId(),
        name: document.getElementById('courseName').value.trim(),
        instructor: document.getElementById('instructor').value.trim(),
        platform: document.getElementById('platform').value,
        link: document.getElementById('courseLink').value.trim(),
        status: document.getElementById('status').value,
        notes: document.getElementById('notes').value.trim(),
        dateAdded: new Date().toISOString()
    };
    
    // Add course to array
    courses.push(course);
    
    // Save to localStorage
    saveCourses();
    
    // Reset form
    courseForm.reset();
    
    // Re-render courses
    renderCourses();
    
    // Show success feedback (optional: could add a toast notification)
    console.log('Course added successfully:', course.name);
}

// Delete a course by ID
function deleteCourse(id) {
    if (confirm('Are you sure you want to delete this course?')) {
        courses = courses.filter(course => course.id !== id);
        saveCourses();
        renderCourses();
    }
}

// ===== SEARCH AND FILTER =====
// Handle search and filter functionality
function handleSearchAndFilter() {
    const searchTerm = searchInput.value.toLowerCase();
    const statusFilter = filterStatus.value;
    const platformFilter = filterPlatform.value;
    
    // Filter courses based on search and filter criteria
    const filteredCourses = courses.filter(course => {
        // Search filter (course name or instructor)
        const matchesSearch = 
            course.name.toLowerCase().includes(searchTerm) ||
            course.instructor.toLowerCase().includes(searchTerm);
        
        // Status filter
        const matchesStatus = !statusFilter || course.status === statusFilter;
        
        // Platform filter
        const matchesPlatform = !platformFilter || course.platform === platformFilter;
        
        return matchesSearch && matchesStatus && matchesPlatform;
    });
    
    renderCourses(filteredCourses);
}

// ===== RENDERING =====
// Render courses to the DOM
function renderCourses(coursesToRender = courses) {
    // Clear current courses
    coursesList.innerHTML = '';
    
    // Show/hide empty state
    if (coursesToRender.length === 0) {
        emptyState.classList.remove('hidden');
        coursesList.style.display = 'none';
    } else {
        emptyState.classList.add('hidden');
        coursesList.style.display = 'grid';
        
        // Render each course
        coursesToRender.forEach(course => {
            const courseCard = createCourseCard(course);
            coursesList.appendChild(courseCard);
        });
    }
}

// Create a course card element
function createCourseCard(course) {
    const card = document.createElement('div');
    card.className = 'course-card';
    
    // Format status for CSS class (remove spaces, lowercase)
    const statusClass = course.status.toLowerCase().replace(/\s+/g, '-');
    
    card.innerHTML = `
        <div class="course-header">
            <h3 class="course-name">${escapeHtml(course.name)}</h3>
            <p class="course-instructor">by ${escapeHtml(course.instructor)}</p>
        </div>
        
        <div class="course-meta">
            <span class="badge badge-platform">${escapeHtml(course.platform)}</span>
            <span class="badge badge-status ${statusClass}">${escapeHtml(course.status)}</span>
        </div>
        
        <a href="${escapeHtml(course.link)}" target="_blank" rel="noopener noreferrer" class="course-link">
            🔗 View Course
        </a>
        
        ${course.notes ? `<div class="course-notes">${escapeHtml(course.notes)}</div>` : ''}
        
        <div class="course-actions">
            <button class="btn-delete" onclick="deleteCourse('${course.id}')">Delete</button>
        </div>
    `;
    
    return card;
}

// ===== STORAGE =====
// Save courses to localStorage
function saveCourses() {
    try {
        localStorage.setItem('courses', JSON.stringify(courses));
    } catch (error) {
        console.error('Error saving courses to localStorage:', error);
        alert('Failed to save courses. Your browser may have storage disabled.');
    }
}

// Load courses from localStorage
function loadCourses() {
    try {
        const storedCourses = localStorage.getItem('courses');
        if (storedCourses) {
            courses = JSON.parse(storedCourses);
        }
    } catch (error) {
        console.error('Error loading courses from localStorage:', error);
        courses = [];
    }
}

// ===== UTILITY FUNCTIONS =====
// Generate a unique ID for each course
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Escape HTML to prevent XSS attacks
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== START APPLICATION =====
// Initialize the application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
