// src/pages/Blog.jsx
import React from 'react';
import '../../cssPages/Blog.css';

const Blog = () => {
    return (
        <>

            <div className="blog-coming-soon">
                <div onClick={() => window.history.back()}>
                    <h3> ← Назад </h3>
                </div>
                <h3>Coming soon...</h3>
            </div>

        </>
    );
};

export default Blog;
