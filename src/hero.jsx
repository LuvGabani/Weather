import axios from 'axios';
import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Cloud, CloudDrizzle, CloudRain, Coffee, Droplet, Info, Sun, User, Wind } from 'react-feather';



function calculateRunningIndex(temp, humi, wind) {
    let rating = 'N/A';


    const COLD_TEMP = 5;
    const HOT_TEMP = 28;
    const HIGH_HUMI = 80;
    const STRONG_WIND = 8;
    const IDEAL_TEMP_LOW = 10;
    const IDEAL_TEMP_HIGH = 20;


    if (temp < COLD_TEMP || temp > HOT_TEMP) {
        rating = 'Poor';
        return { rating, reason: "Extreme temperatures." };
    }
    if (humi > HIGH_HUMI && temp > IDEAL_TEMP_HIGH) {
        rating = 'Poor';
        return { rating, reason: "High heat and humidity." };
    }
    if (wind > STRONG_WIND) {
        rating = 'Poor';
        return { rating, reason: "High wind speeds." };
    }

    if ((temp >= COLD_TEMP && temp < IDEAL_TEMP_LOW) || (temp > IDEAL_TEMP_HIGH && temp <= HOT_TEMP)) {
        rating = 'Moderate';
        return { rating, reason: "Temperature slightly outside ideal range." };
    }
    if (humi >= 65) {
        rating = 'Moderate';
        return { rating, reason: "Elevated humidity." };
    }


    if (temp >= 12 && temp <= 18 && humi < 50 && wind <= 2) {
        rating = 'Excellent';
        return { rating, reason: "Near-perfect running weather." };
    }


    rating = 'Good';
    colorClass = 'text-green-500';
    return { rating, reason: "Generally pleasant conditions." };
}


function getOutfitRecommendation(temp, pop, wind) {
    let recommendation = "Check the forecast for details.";
    let icon = <Sun size={24} color="white" />;

    const IS_RAINY = pop >= 0.3;
    const IS_WINDY = wind >= 5;


    if (temp < 10) {
        recommendation = "Heavy coat, gloves, and a hat.";
        icon = <AlertTriangle size={24} color="white" />;
        if (IS_RAINY) {
            recommendation = "Heavy coat, waterproof layer, and umbrella.";
            icon = <CloudRain size={24} color="white" />;
        }
    }

    else if (temp >= 10 && temp <= 18) {
        recommendation = "Light jacket or sweater. Good for layering.";
        icon = <Coffee size={24} color="white" />;
        if (IS_RAINY) {
            recommendation = "Water-resistant jacket and an umbrella.";
            icon = <CloudRain size={24} color="white" />;
        } else if (IS_WINDY) {
            recommendation = "Windbreaker or light shell jacket required.";
            icon = <Wind size={24} color="white" />;
        }
    }

    else if (temp > 18 && temp <= 27) {
        recommendation = "T-shirt or light shirt. Maybe a light cover for evenings.";
        icon = <Cloud size={24} color="White" />;
        if (IS_RAINY) {
            recommendation = "T-shirt and definitely bring an umbrella!";
            icon = <CloudRain size={24} color="white" />;
        }
    }

    else {
        recommendation = "Light, breathable fabrics. Stay hydrated!";
        icon = <Droplet size={24} color="white" />;
        if (IS_RAINY) {
            recommendation = "Very light clothes. It's hot, but rain is possible.";
            icon = <CloudDrizzle size={24} color="white" />;
        }
    }

    return { recommendation, icon };
}



function Hero({ setBackgroundCondition }) {
    const [data, setData] = useState({});
    const [location, setLocation] = useState('');
    const [runningIndex, setRunningIndex] = useState(null);
    const [outfitSuggestion, setOutfitSuggestion] = useState(null);
    //const [forecastData, setForecastData] = useState({});

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${location}&units=metric&appid=8fe3ba36da806810c4822a4a5cd994b8`;

    //const forecastUrl = `api.openweathermap.org/data/2.5/forecast?q={location}&appid=8fe3ba36da806810c4822a4a5cd994b8`;

    const searchLocation = (event) => {
        if (event.key === 'Enter') {
            axios.get(url).then((response) => {
                const fetchedData = response.data;
                setData(fetchedData);
                console.log(fetchedData);


                const tempC = fetchedData.main.temp;
                const humidity = fetchedData.main.humidity;
                const windMs = fetchedData.wind.speed;

                if (fetchedData.weather && fetchedData.weather.length > 0) {
                    setBackgroundCondition(fetchedData.weather[0].main);
                }

                const rsiResult = calculateRunningIndex(tempC, humidity, windMs);
                setRunningIndex(rsiResult);

                const popPlaceholder = 0.1;
                const outfitResult = getOutfitRecommendation(tempC, popPlaceholder, windMs);
                setOutfitSuggestion(outfitResult);

            }).catch(error => {
                console.error("Error fetching data:", error);
                setData({});
                setRunningIndex(null);
                setOutfitSuggestion(null);

                setBackgroundCondition('default');
            });

            setLocation('');
        }
    }

    return (
        <>
            <div className="flex justify-center w-full my-4">
                <input
                    type="text"
                    placeholder="Search for a city"
                    className="p-2 pl-4 bg-white/10 backdrop-blur-sm rounded-full focus:outline-none w-full max-w-sm text-center"
                    value={location}
                    onChange={event => setLocation(event.target.value)}
                    onKeyPress={searchLocation}
                />
            </div>

            {data.name !== undefined && (
                <>
                    <div className="w-full text-left ml-4 mb-6">
                        <h2 className="text-5xl sm:text-5xl font-bold tracking-wide">{data.name}</h2>
                    </div>


                    <div className="p-4 w-full">

                        <div className="flex flex-row items-start gap-4 mb-4">

                            <div className="flex flex-col items-start justify-center w-1/4 sm:w-1/3 md:w-1/4 bg-white/10 backdrop-blur-sm rounded-lg p-8 px-4">
                                {data.weather ? <p className="text-xl sm:text-2xl font-bold">{data.weather[0].main}</p> : null}
                                {data.main ? <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold">{data.main.temp.toFixed()}°C</h1> : null}
                                <div className="mt-4 flex flex-row items-center gap-2">
                                    <p className="text-sm sm:text-md">Feels like</p>
                                    {data.main ? <h3 className="text-xl sm:text-2xl font-medium">{data.main.feels_like.toFixed()}°C</h3> : null}
                                </div>
                            </div>


                            <div className="flex flex-col items-center justify-center w-1/4 sm:w-1/3 md:w-1/4 bg-white/10 backdrop-blur-sm rounded-lg p-8.5 px-2">
                                <Cloud size={36} color="white" />
                                <div className="mt-4 flex flex-row items-center gap-2">
                                    <ChevronUp size={36} color="white" /><p className="text-xl sm:text-md">High</p>
                                    {data.main ? <h3 className="text-6xl sm:text-4xl font-medium">{data.main.temp_max.toFixed()}°C</h3> : null}
                                </div>
                                <div className="mt-4 flex flex-row items-center gap-2">
                                    <ChevronDown size={36} color="white" /><p className="text-xl sm:text-md">Low</p>
                                    {data.main ? <h3 className="text-6xl sm:text-4xl font-medium">{data.main.temp_min.toFixed()}°C</h3> : null}
                                </div>
                            </div>


                            <div className="flex flex-col items-center justify-center w-1 /4 sm:w-1/3 md:w-1/4 bg-white/10 backdrop-blur-sm rounded-lg p-10 px-2">
                                <Droplet size={36} color="white" />
                                {data.main ? <h1 className="text-6xl sm:text-5xl font-bold mt-4">{data.main.humidity}%</h1> : null}
                                <p className="text-lg sm:text-lg mt-2 font-bold">Humidity</p>
                            </div>


                            <div className="flex flex-col items-center justify-center w-1/4 sm:w-1/3 md:w-1/4 bg-white/10 backdrop-blur-sm rounded-lg p-10 px-2">
                                <Wind size={36} color="white" />
                                {data.wind ? <h1 className="text-6xl sm:text-5xl mt-4 font-bold">{(data.wind.speed * 3.6).toFixed(1)} km/h</h1> : null}
                                <p className="text-lg sm:text-lg mt-2 font-bold">Wind</p>
                            </div>
                        </div>


                        {(runningIndex || outfitSuggestion) && (
                            <div className="flex justify-center w-full">
                                <div className="grid grid-cols-2 gap-4  w-full">


                                    {runningIndex && (
                                        <div className={`p-4 sm:p-6 rounded-xl shadow-xl bg-white/10 backdrop-blur-sm`}>
                                            <div className='flex justify-start items-start gap-3'>
                                                <User size={28} color="white" className='mt-1' />
                                                <h3 className="text-xl sm:text-3xl font-medium mb-2 text-white"> Running Index</h3>
                                            </div>
                                            <div className="flex justify-between items-center mt-2">
                                                <span className={"text-4xl sm:text-5xl font-bold"}>{runningIndex.rating}</span>
                                                <p className="text-sm sm:text-md opacity-90 italic text-right max-w-xs text-white">{runningIndex.reason}</p>
                                            </div>
                                        </div>
                                    )}


                                    {outfitSuggestion && (
                                        <div className={`p-4 sm:p-6 rounded-xl shadow-xl bg-white/10 backdrop-blur-sm`}>
                                            <div className='flex justify-start items-start gap-3'>
                                                <Info size={28} color="white" className='mt-1' />
                                                <h3 className="text-xl sm:text-3xl font-medium mb-2 text-white">Outfit Suggestion</h3>
                                            </div>
                                            <div className="flex items-center justify-start gap-4 p-1 mt-4">
                                                <span>{outfitSuggestion.icon}</span>
                                                <p className="text-md sm:text-xl opacity-90 italic text-right text-white">
                                                    {outfitSuggestion.recommendation}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>


                </>
            )}
        </>
    )
}

export default Hero;