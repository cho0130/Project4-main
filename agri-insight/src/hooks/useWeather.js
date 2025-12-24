import { useState, useEffect } from 'react';
import { fetchWeather } from '../services/weatherApi';

export const useWeather = (location) => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let mounted = true;

        const loadData = async () => {
            if (!location) return;

            setLoading(true);
            try {
                const data = await fetchWeather(location);
                if (mounted) {
                    setWeather(data);
                    setError(null);
                }
            } catch (err) {
                if (mounted) {
                    setError(err.message);
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            mounted = false;
        };
    }, [location]);

    return { weather, loading, error };
};
