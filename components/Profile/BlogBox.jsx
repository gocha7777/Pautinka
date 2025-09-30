import React from 'react';
import { Link } from 'react-router-dom';

const BlogBox = () => (
    <div className="blog-box">
        <Link to="/blog" className="blog-link">
            <img src="https://i.ibb.co/svJP0N0S/image.png" />
        </Link>
    </div>
);

export default BlogBox;