// src/components/SlideList.js

import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import { API_BASE_URL } from '../config/api';
function SlideList() {
    const [slides, setSlides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const fetchSlides = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/slides`);
            setSlides(response.data);
            setLoading(false);
        } catch (err) {
            setError(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSlides();
    }, []);

    const handLingDelete = async (id) => {
        try {
            await axios.delete(`${API_BASE_URL}/slides/${id}`);
            fetchSlides(); // Refresh the list after successful deletion
        } catch (err) {
            console.error("Failed to delete slide:", err);
            // Handle error, e.g., show a message to the user
        }
    };

    const handlingUpload = () => {
        navigate("/slides/upload"); // Correct path to your upload component
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    if (error) {
        return <div>Error: {error.message}</div>;
    }

    return (
        <div>
            <h1>Slide Management</h1>
            <button onClick={handlingUpload}>Upload New Slide</button>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Image</th>
                        <th>Title</th>
                        <th>Active</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {slides.map((slide) => (
                        <tr key={slide.id}>
                            <td>{slide.id}</td>
                            <td>
                                <img src={slide.imgUrl?.startsWith('http') ? slide.imgUrl : `${API_BASE_URL}${slide.imgUrl}`} alt={slide.title} style={{ width: "100px", height: "auto" }} />
                            </td>
                            <td>{slide.title}</td>
                            <td>{slide.active ? "Yes" : "No"}</td>
                            <td>
                                <button onClick={() => handLingDelete(slide.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default SlideList;