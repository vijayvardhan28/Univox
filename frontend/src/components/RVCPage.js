
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/App.css';
import { Link } from 'react-router-dom';

function RVCPage() {
    const [models, setModels] = useState([]);
    const [selectedModel, setSelectedModel] = useState('');
    const [audioFile, setAudioFile] = useState(null);
    const [pitch, setPitch] = useState(0);
    const [loading, setLoading] = useState(false);
    const [outputUrl, setOutputUrl] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Fetch available models on mount
        axios.get('http://127.0.0.1:8000/rvc/models')
            .then(res => {
                setModels(res.data.models);
                if (res.data.models.length > 0) {
                    setSelectedModel(res.data.models[0]);
                }
            })
            .catch(err => console.error("Failed to fetch models", err));
    }, []);

    const handleFileChange = (e) => {
        setAudioFile(e.target.files[0]);
    };

    const handleConvert = async () => {
        if (!audioFile || !selectedModel) {
            setError("Please select a model and an audio file.");
            return;
        }

        setLoading(true);
        setError(null);
        setOutputUrl(null);

        const formData = new FormData();
        formData.append('audio_file', audioFile);
        formData.append('model_name', selectedModel);
        formData.append('f0_up_key', pitch);

        try {
            const response = await axios.post('http://127.0.0.1:8000/rvc/convert', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setOutputUrl(response.data.output_url);
        } catch (err) {
            console.error(err);
            setError("Conversion failed. Check backend logs.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app">
             <header className="header">
                <Link to="/" style={{ textDecoration: 'none' }}>
                    <h1 className="logo">Univox</h1>
                </Link>
                <div className="nav-buttons">
                    <Link to="/"><button className="nav-button">Home</button></Link>
                </div>
            </header>

            <main className="main-content">
                <h2 className="main-title">AI Voice Conversion</h2>
                <p className="description">
                    Transform your voice using RVC models. Upload an audio file and select a target voice.
                </p>

                <div className="upload-section" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'left' }}>
                    
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label>1. Select Voice Model:</label>
                        <select 
                            value={selectedModel} 
                            onChange={(e) => setSelectedModel(e.target.value)}
                            style={{ display: 'block', width: '100%', padding: '10px', marginTop: '5px' }}
                        >
                            {models.length === 0 && <option>No models found (add .pth to backend/rvc_models)</option>}
                            {models.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label>2. Upload Audio (WAV/MP3):</label>
                        <input 
                            type="file" 
                            accept="audio/*" 
                            onChange={handleFileChange}
                            style={{ display: 'block', width: '100%', marginTop: '5px' }} 
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label>3. Pitch Shift (Semitones): {pitch}</label>
                        <input 
                            type="range" 
                            min="-12" 
                            max="12" 
                            value={pitch} 
                            onChange={(e) => setPitch(parseInt(e.target.value))}
                            style={{ display: 'block', width: '100%', marginTop: '5px' }} 
                        />
                        <small>Adjust pitch for male-to-female (+12) or female-to-male (-12) conversions.</small>
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '30px' }}>
                        <button 
                            className="start-button" 
                            onClick={handleConvert} 
                            disabled={loading || models.length === 0}
                        >
                            {loading ? 'Converting...' : 'Convert Voice'}
                        </button>
                    </div>

                    {error && <div style={{ color: 'red', marginTop: '20px', textAlign: 'center' }}>{error}</div>}

                    {outputUrl && (
                        <div className="result-section" style={{ marginTop: '40px', textAlign: 'center' }}>
                            <h3>Result</h3>
                            <audio controls src={outputUrl} style={{ width: '100%' }}></audio>
                            <br/>
                            <a href={outputUrl} download="converted_audio.wav">
                                <button className="nav-button" style={{ marginTop: '10px' }}>Download</button>
                            </a>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default RVCPage;
