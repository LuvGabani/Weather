import { useState } from 'react';
import './App.css';
import Hero from './hero';

function App() {

  const [weatherCondition, setWeatherCondition] = useState('Clear');


  const getBackgroundImage = (condition) => {

    const lowerCaseCondition = condition ? condition.toLowerCase() : 'default';


    const imageMap = {
      'rain': '/rain.jpg',
      'drizzle': '/rain.jpg',
      'thunderstorm': '/thunderstorm.jpg',
      'snow': '/snow.jpg',
      'clouds': '/cloud.jpg',
      'mist': '/mist.jpg',
      'smoke': '/mist.jpg',
      'haze': '/mist.jpg',
      'fog': '/mist.jpg',
      'dust': '/mist.jpg',
      'sand': '/mist.jpg',
      'squall': '/mist.jpg',
      'tornado': '/thunderstorm.jpg',
      'clear': '/sky.jpg',
      'default': '/sky.jpg',
    };

    return imageMap[lowerCaseCondition] || imageMap['default'];
  };


  const setBackground = (condition) => {
    setWeatherCondition(condition);
  };

  const currentBackground = getBackgroundImage(weatherCondition);

  return (
    <div className="relative w-full h-screen text-white">
      <div
        className="absolute inset-0 w-full h-full bg-cover bg-center"

        style={{ backgroundImage: `url('${currentBackground}')` }}
      ></div>

      <div className="absolute inset-0 w-full h-full bg-black/40"></div>


      <div className="relative z-10 p-4">
        <Hero setBackgroundCondition={setBackground} />
      </div>
    </div>
  )
}

export default App;