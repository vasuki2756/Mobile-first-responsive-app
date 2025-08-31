import React, { useState, useEffect, useRef } from 'react';
import { Sun, Moon, Clock, Play, Pause, RotateCcw, Bell, BellRing, Cloud, CloudRain, CloudSnow, Thermometer, Eye, Wind, Droplets, Settings, Smartphone, RotateCw, Mic, MicOff, MapPin, Home, Volume2 } from 'lucide-react';

const OrientationApp = () => {
  const [orientation, setOrientation] = useState('portrait-primary');
  const [isDark, setIsDark] = useState(false);
  const [time, setTime] = useState(new Date());
  const [showHomeScreen, setShowHomeScreen] = useState(true);
  
  // Stopwatch state
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const stopwatchRef = useRef();
  
  // Timer state
  const [timerMinutes, setTimerMinutes] = useState(5);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerTime, setTimerTime] = useState(300); // 5 minutes in seconds
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerRef = useRef();
  
  // Alarm state
  const [alarmHour, setAlarmHour] = useState(8);
  const [alarmMinute, setAlarmMinute] = useState(0);
  const [isAlarmSet, setIsAlarmSet] = useState(false);
  const [alarmTriggered, setAlarmTriggered] = useState(false);
  
  // Weather state
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherCity, setWeatherCity] = useState('London');
  const [weatherError, setWeatherError] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Check for speech recognition support
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setSpeechSupported(true);
    }
  }, []);

  // Check alarm trigger
  useEffect(() => {
    if (isAlarmSet) {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      
      if (currentHour === alarmHour && currentMinute === alarmMinute && !alarmTriggered) {
        setAlarmTriggered(true);
        // You could add sound/notification here
        setTimeout(() => setAlarmTriggered(false), 60000); // Reset after 1 minute
      }
    }
  }, [time, isAlarmSet, alarmHour, alarmMinute, alarmTriggered]);

  // Orientation detection
  useEffect(() => {
    const handleOrientationChange = () => {
      if (window.screen && window.screen.orientation) {
        setOrientation(window.screen.orientation.type);
      } else {
        // Fallback using window dimensions and orientation
        const isLandscape = window.innerWidth > window.innerHeight;
        const orientationAngle = window.orientation || 0;
        
        if (isLandscape) {
          setOrientation(orientationAngle === -90 ? 'landscape-secondary' : 'landscape-primary');
        } else {
          setOrientation(orientationAngle === 180 ? 'portrait-secondary' : 'portrait-primary');
        }
      }
    };

    handleOrientationChange();
    
    if (window.screen && window.screen.orientation) {
      window.screen.orientation.addEventListener('change', handleOrientationChange);
      return () => window.screen.orientation.removeEventListener('change', handleOrientationChange);
    } else {
      window.addEventListener('orientationchange', handleOrientationChange);
      window.addEventListener('resize', handleOrientationChange);
      return () => {
        window.removeEventListener('orientationchange', handleOrientationChange);
        window.removeEventListener('resize', handleOrientationChange);
      };
    }
  }, []);

  // Auto-hide home screen after orientation change
  useEffect(() => {
    if (!showHomeScreen) return;
    
    const timer = setTimeout(() => {
      setShowHomeScreen(false);
    }, 5000); // Hide home screen after 5 seconds of no interaction
    
    return () => clearTimeout(timer);
  }, [orientation, showHomeScreen]);

  // Stopwatch functionality
  useEffect(() => {
    if (isStopwatchRunning) {
      stopwatchRef.current = setInterval(() => {
        setStopwatchTime(prev => prev + 10);
      }, 10);
    } else {
      clearInterval(stopwatchRef.current);
    }
    return () => clearInterval(stopwatchRef.current);
  }, [isStopwatchRunning]);

  // Timer functionality
  useEffect(() => {
    if (isTimerRunning && timerTime > 0) {
      timerRef.current = setInterval(() => {
        setTimerTime(prev => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            // Timer finished - could add sound/notification here
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isTimerRunning, timerTime]);

  // Weather API call
  useEffect(() => {
    const fetchWeather = async () => {
      if (orientation.includes('landscape') && weatherCity.trim()) {
        setWeatherLoading(true);
        setWeatherError(null);
        
        try {
          const API_KEY = '698c08a9f0afae24eca713eb6399aeaf';
          const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(weatherCity)}&appid=${API_KEY}&units=metric`
          );
          
          if (response.ok) {
            const data = await response.json();
            setWeather({
              temperature: Math.round(data.main.temp),
              condition: data.weather[0].main,
              description: data.weather[0].description,
              humidity: data.main.humidity,
              windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
              visibility: Math.round(data.visibility / 1000), // Convert m to km
              location: `${data.name}, ${data.sys.country}`,
              icon: data.weather[0].icon,
              feelsLike: Math.round(data.main.feels_like),
              pressure: data.main.pressure
            });
          } else {
            throw new Error(`Weather data not found for ${weatherCity}`);
          }
        } catch (error) {
          console.error('Weather fetch error:', error);
          setWeatherError(error.message);
          // Fallback to mock data if API fails
          setWeather({
            temperature: 24,
            condition: 'Partly Cloudy',
            description: 'partly cloudy',
            humidity: 65,
            windSpeed: 12,
            visibility: 10,
            location: weatherCity,
            icon: '02d',
            feelsLike: 26,
            pressure: 1013
          });
        }
        setWeatherLoading(false);
      }
    };
    
    const debounceTimer = setTimeout(fetchWeather, 500);
    return () => clearTimeout(debounceTimer);
  }, [orientation, weatherCity]);

  const formatStopwatchTime = (time) => {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    const centiseconds = Math.floor((time % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
  };

  const formatTimerTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const resetStopwatch = () => {
    setStopwatchTime(0);
    setIsStopwatchRunning(false);
  };

  const resetTimer = () => {
    setTimerTime(timerMinutes * 60 + timerSeconds);
    setIsTimerRunning(false);
  };

  const setTimer = () => {
    const totalSeconds = timerMinutes * 60 + timerSeconds;
    setTimerTime(totalSeconds);
  };

  const getWeatherIcon = (condition, iconCode) => {
    // Use OpenWeatherMap icon codes for better accuracy
    if (iconCode) {
      if (iconCode.includes('01')) return <Sun className="w-16 h-16 text-yellow-500" />;
      if (iconCode.includes('02') || iconCode.includes('03') || iconCode.includes('04')) return <Cloud className="w-16 h-16 text-gray-500" />;
      if (iconCode.includes('09') || iconCode.includes('10')) return <CloudRain className="w-16 h-16 text-blue-500" />;
      if (iconCode.includes('13')) return <CloudSnow className="w-16 h-16 text-blue-200" />;
    }
    
    // Fallback to condition-based icons
    if (condition?.includes('Rain')) return <CloudRain className="w-16 h-16 text-blue-500" />;
    if (condition?.includes('Snow')) return <CloudSnow className="w-16 h-16 text-blue-200" />;
    if (condition?.includes('Cloud')) return <Cloud className="w-16 h-16 text-gray-500" />;
    return <Sun className="w-16 h-16 text-yellow-500" />;
  };

  // Voice recognition for city input
  const startListening = () => {
    if (!speechSupported) return;
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    setIsListening(true);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setWeatherCity(transcript.trim());
      setIsListening(false);
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
    
    recognition.start();
  };

  const getOrientationInfo = (orientation) => {
    switch (orientation) {
      case 'portrait-primary':
        return { name: 'Portrait Upright', feature: 'Alarm Clock', icon: <Bell className="w-8 h-8" /> };
      case 'landscape-primary':
        return { name: 'Landscape Right', feature: 'Stopwatch', icon: <Play className="w-8 h-8" /> };
      case 'portrait-secondary':
        return { name: 'Portrait Upside-Down', feature: 'Timer', icon: <Clock className="w-8 h-8" /> };
      case 'landscape-secondary':
        return { name: 'Landscape Left', feature: 'Weather', icon: <Cloud className="w-8 h-8" /> };
      default:
        return { name: 'Portrait Upright', feature: 'Alarm Clock', icon: <Bell className="w-8 h-8" /> };
    }
  };

  // Home Screen Component
  const HomeScreen = () => {
    const currentOrientation = getOrientationInfo(orientation);
    
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-8 space-y-8 ${isDark ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-blue-50 to-purple-50 text-gray-900'}`}>
        {/* Welcome Section */}
        <div className="text-center space-y-4">
          <div className={`p-6 rounded-full ${isDark ? 'bg-gradient-to-br from-blue-600 to-purple-600' : 'bg-gradient-to-br from-blue-400 to-purple-500'} mx-auto w-24 h-24 flex items-center justify-center animate-pulse`}>
            <Smartphone className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            🚀 Dynamic View
          </h1>
          <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            Rotate your device to explore different features
          </p>
          <div className="text-6xl font-mono font-bold animate-pulse">
            {time.toLocaleTimeString()}
          </div>
        </div>

        {/* Theme Toggle Section */}
        <div className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'} w-full max-w-sm shadow-lg`}>
          <h3 className="text-xl font-semibold mb-4 text-center flex items-center justify-center">
            <Settings className="w-5 h-5 mr-2" />
            🎨 Theme Settings
          </h3>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Dark Mode</span>
            <button
              onClick={() => setIsDark(!isDark)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isDark ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isDark ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          <div className="flex items-center justify-center space-x-4 mt-4 pt-4 border-t border-gray-300 dark:border-gray-600">
            <Sun className={`w-6 h-6 ${isDark ? 'text-gray-500' : 'text-yellow-500'}`} />
            <Moon className={`w-6 h-6 ${isDark ? 'text-blue-400' : 'text-gray-500'}`} />
          </div>
        </div>

        {/* Current Orientation Info */}
        <div className={`p-6 rounded-2xl ${isDark ? 'bg-gradient-to-r from-gray-800 to-gray-700 border border-gray-600' : 'bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200'} w-full max-w-sm shadow-lg`}>
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center space-x-2">
              {currentOrientation.icon}
              <RotateCw className="w-5 h-5 animate-spin text-blue-500" />
            </div>
            <h4 className="font-semibold">{currentOrientation.name}</h4>
            <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              Currently showing: <span className="font-medium text-blue-500">{currentOrientation.feature}</span>
            </p>
          </div>
        </div>

        {/* Feature Guide */}
        <div className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'} w-full max-w-lg shadow-lg`}>
          <h3 className="text-lg font-semibold mb-4 text-center">🔄 Orientation Guide</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Bell className="w-5 h-5 text-blue-500" />
              <span className="text-sm"><strong>📱 Portrait Upright:</strong> Alarm Clock</span>
            </div>
            <div className="flex items-center space-x-3">
              <Play className="w-5 h-5 text-green-500" />
              <span className="text-sm"><strong>📱 Landscape Right:</strong> Stopwatch</span>
            </div>
            <div className="flex items-center space-x-3">
              <Clock className="w-5 h-5 text-orange-500" />
              <span className="text-sm"><strong>🔄 Portrait Upside-Down:</strong> Timer</span>
            </div>
            <div className="flex items-center space-x-3">
              <Cloud className="w-5 h-5 text-purple-500" />
              <span className="text-sm"><strong>🔄 Landscape Left:</strong> Weather with Voice Input</span>
            </div>
          </div>
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-xs text-center text-blue-600 dark:text-blue-400">
              💡 Tip: Rotate your device to switch between features instantly!
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowHomeScreen(false)}
          className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg"
        >
          🚀 Start Using App
        </button>
      </div>
    );
  };

  // Component for Portrait Mode (Alarm)
  const AlarmComponent = () => (
    <div className={`min-h-screen flex flex-col items-center justify-center p-8 space-y-8 ${isDark ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-blue-50 to-purple-50 text-gray-900'}`}>
      <div className="text-center space-y-4">
        <Bell className={`w-24 h-24 mx-auto ${isDark ? 'text-blue-400' : 'text-blue-600'} ${alarmTriggered ? 'animate-bounce' : ''}`} />
        <h1 className="text-4xl font-bold">⏰ Alarm Clock</h1>
        <div className={`text-6xl font-mono font-bold ${alarmTriggered ? 'text-red-500 animate-pulse' : ''}`}>
          {time.toLocaleTimeString()}
        </div>
        {alarmTriggered && (
          <div className="text-red-500 font-bold animate-pulse flex items-center justify-center">
            <Volume2 className="w-6 h-6 mr-2" />
            🚨 ALARM! ALARM! ALARM! 🚨
          </div>
        )}
      </div>
      
      <div className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800 shadow-xl' : 'bg-white shadow-lg'} w-full max-w-sm`}>
        <h3 className="text-xl font-semibold mb-4 text-center">🕐 Set Alarm</h3>
        <div className="flex justify-center space-x-4 mb-6">
          <div className="flex flex-col items-center">
            <label className="text-sm mb-2">Hour</label>
            <input
              type="number"
              min="0"
              max="23"
              value={alarmHour}
              onChange={(e) => setAlarmHour(parseInt(e.target.value) || 0)}
              className={`w-16 p-2 rounded text-center ${isDark ? 'bg-gray-700 text-white' : 'bg-white'} border-2 border-blue-200 focus:border-blue-500 outline-none`}
            />
          </div>
          <div className="flex flex-col items-center">
            <label className="text-sm mb-2">Minute</label>
            <input
              type="number"
              min="0"
              max="59"
              value={alarmMinute}
              onChange={(e) => setAlarmMinute(parseInt(e.target.value) || 0)}
              className={`w-16 p-2 rounded text-center ${isDark ? 'bg-gray-700 text-white' : 'bg-white'} border-2 border-blue-200 focus:border-blue-500 outline-none`}
            />
          </div>
        </div>
        <button
          onClick={() => {
            setIsAlarmSet(!isAlarmSet);
            setAlarmTriggered(false);
          }}
          className={`w-full py-3 rounded-xl font-semibold transition-all transform hover:scale-105 ${
            isAlarmSet
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          {isAlarmSet ? (
            <>
              <BellRing className="w-5 h-5 inline mr-2" />
              ✅ Alarm Active
            </>
          ) : (
            <>
              <Bell className="w-5 h-5 inline mr-2" />
              Set Alarm
            </>
          )}
        </button>
        {isAlarmSet && (
          <p className="text-center mt-2 text-sm text-green-500 font-medium">
            ⏰ Alarm set for {alarmHour.toString().padStart(2, '0')}:{alarmMinute.toString().padStart(2, '0')}
          </p>
        )}
      </div>

      <button
        onClick={() => setShowHomeScreen(true)}
        className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all"
      >
        <Home className="w-4 h-4 inline mr-2" />
        Home
      </button>
    </div>
  );

  // Component for Landscape Mode (Stopwatch)
  const StopwatchComponent = () => (
    <div className={`min-h-screen flex items-center justify-center p-8 ${isDark ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-green-50 to-blue-50 text-gray-900'}`}>
      <div className="text-center space-y-8 w-full max-w-md">
        <h1 className="text-4xl font-bold">⏱️ Stopwatch</h1>
        <div className={`text-8xl font-mono font-bold ${isDark ? 'text-green-400' : 'text-green-600'} bg-gray-100 dark:bg-gray-800 p-6 rounded-2xl shadow-xl`}>
          {formatStopwatchTime(stopwatchTime)}
        </div>
        <div className="flex justify-center space-x-6">
          <button
            onClick={() => setIsStopwatchRunning(!isStopwatchRunning)}
            className={`p-6 rounded-full ${
              isStopwatchRunning
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-green-500 hover:bg-green-600'
            } text-white transition-all transform hover:scale-110 shadow-lg`}
          >
            {isStopwatchRunning ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
          </button>
          <button
            onClick={resetStopwatch}
            className="p-6 rounded-full bg-gray-500 hover:bg-gray-600 text-white transition-all transform hover:scale-110 shadow-lg"
          >
            <RotateCcw className="w-8 h-8" />
          </button>
        </div>
        <p className="text-sm opacity-75">
          {isStopwatchRunning ? '⏸️ Click to pause' : '▶️ Click to start'}
        </p>
        
        <button
          onClick={() => setShowHomeScreen(true)}
          className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all"
        >
          <Home className="w-4 h-4 inline mr-2" />
          Home
        </button>
      </div>
    </div>
  );

  // Component for Portrait Upside Down (Timer)
  const TimerComponent = () => (
    <div className={`min-h-screen flex flex-col items-center justify-center p-8 space-y-8 transform rotate-180 ${isDark ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-orange-50 to-red-50 text-gray-900'}`}>
      <div className="text-center space-y-4 transform rotate-180">
        <Clock className={`w-24 h-24 mx-auto ${isDark ? 'text-orange-400' : 'text-orange-600'}`} />
        <h1 className="text-4xl font-bold">⏲️ Timer</h1>
        <div className={`text-8xl font-mono font-bold ${timerTime <= 10 && timerTime > 0 ? 'text-red-500 animate-pulse' : isDark ? 'text-orange-400' : 'text-orange-600'} bg-gray-100 dark:bg-gray-800 p-6 rounded-2xl shadow-xl`}>
          {formatTimerTime(timerTime)}
        </div>
        {timerTime === 0 && (
          <div className="text-red-500 font-bold animate-bounce flex items-center justify-center">
            <Volume2 className="w-6 h-6 mr-2" />
            ⏰ TIME'S UP! ⏰
          </div>
        )}
      </div>
      
      <div className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800 shadow-xl' : 'bg-white shadow-lg'} w-full max-w-sm transform rotate-180`}>
        <h3 className="text-xl font-semibold mb-4 text-center">🕐 Set Timer</h3>
        <div className="flex justify-center space-x-4 mb-6">
          <div className="flex flex-col items-center">
            <label className="text-sm mb-2">Minutes</label>
            <input
              type="number"
              min="0"
              max="99"
              value={timerMinutes}
              onChange={(e) => setTimerMinutes(parseInt(e.target.value) || 0)}
              className={`w-16 p-2 rounded text-center ${isDark ? 'bg-gray-700 text-white' : 'bg-white'} border-2 border-orange-200 focus:border-orange-500 outline-none`}
            />
          </div>
          <div className="flex flex-col items-center">
            <label className="text-sm mb-2">Seconds</label>
            <input
              type="number"
              min="0"
              max="59"
              value={timerSeconds}
              onChange={(e) => setTimerSeconds(parseInt(e.target.value) || 0)}
              className={`w-16 p-2 rounded text-center ${isDark ? 'bg-gray-700 text-white' : 'bg-white'} border-2 border-orange-200 focus:border-orange-500 outline-none`}
            />
          </div>
        </div>
        <div className="flex space-x-2 mb-4">
          <button
            onClick={setTimer}
            className="flex-1 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-all transform hover:scale-105"
          >
            Set
          </button>
          <button
            onClick={() => setIsTimerRunning(!isTimerRunning)}
            disabled={timerTime === 0}
            className={`flex-1 py-2 rounded-xl font-semibold transition-all transform hover:scale-105 ${
              isTimerRunning
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white disabled:bg-gray-400'
            }`}
          >
            {isTimerRunning ? 'Pause' : 'Start'}
          </button>
          <button
            onClick={resetTimer}
            className="flex-1 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-xl font-semibold transition-all transform hover:scale-105"
          >
            Reset
          </button>
        </div>
        
        <button
          onClick={() => setShowHomeScreen(true)}
          className="w-full py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all"
        >
          <Home className="w-4 h-4 inline mr-2" />
          Home
        </button>
      </div>
    </div>
  );
    // Component for Landscape Left (Weather)
  const WeatherComponent = () => (
    <div className={`min-h-screen flex flex-col items-center justify-start p-8 space-y-8 ${isDark ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-purple-50 to-blue-50 text-gray-900'}`}>
      <div className="text-center space-y-4 w-full max-w-md">
        <div className="flex items-center justify-center space-x-2">
          {getWeatherIcon(weather?.condition, weather?.icon)}
          <RotateCcw className="w-6 h-6 animate-spin text-blue-500" />
        </div>
        <h1 className="text-4xl font-bold">{weather?.location || weatherCity}</h1>
        {weatherLoading ? (
          <p className="text-gray-500">Fetching weather...</p>
        ) : weatherError ? (
          <p className="text-red-500">{weatherError}</p>
        ) : weather ? (
          <div className="space-y-2">
            <p className="text-3xl font-semibold">{weather.temperature}°C (Feels like {weather.feelsLike}°C)</p>
            <p className="capitalize">{weather.description}</p>
            <div className="flex justify-around mt-2">
              <div className="flex flex-col items-center">
                <Droplets className="w-6 h-6 text-blue-400" />
                <span>{weather.humidity}%</span>
              </div>
              <div className="flex flex-col items-center">
                <Wind className="w-6 h-6 text-gray-500" />
                <span>{weather.windSpeed} km/h</span>
              </div>
              <div className="flex flex-col items-center">
                <Eye className="w-6 h-6 text-gray-500" />
                <span>{weather.visibility} km</span>
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex mt-6 space-x-2">
          <input
            type="text"
            placeholder="Enter city"
            value={weatherCity}
            onChange={(e) => setWeatherCity(e.target.value)}
            className={`flex-1 p-2 rounded-xl border-2 focus:outline-none focus:border-blue-500 ${
              isDark ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-300'
            }`}
          />
          <button
            onClick={startListening}
            className={`p-2 rounded-xl border-2 border-blue-500 ${isListening ? 'bg-blue-500 text-white' : ''}`}
          >
            {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>
        </div>

        <button
          onClick={() => setShowHomeScreen(true)}
          className="mt-4 px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all"
        >
          <Home className="w-4 h-4 inline mr-2" />
          Home
        </button>
      </div>
    </div>
  );

  // Main return - show HomeScreen first, then feature screens
    return (
    <>
      {showHomeScreen ? (
        <HomeScreen />
      ) : orientation === 'portrait-primary' ? (
        <AlarmComponent />
      ) : orientation === 'landscape-primary' ? (
        <StopwatchComponent />
      ) : orientation === 'portrait-secondary' ? (
        <TimerComponent />
      ) : orientation === 'landscape-secondary' ? (
        <WeatherComponent />
      ) : (
        <HomeScreen />
      )}
    </>
  );
};

export default OrientationApp;

