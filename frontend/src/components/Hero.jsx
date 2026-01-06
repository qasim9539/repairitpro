const Hero = () => {
  return (
    <section className="bg-gradient-to-r from-primary to-secondary min-h-screen flex items-center pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Professional Repair Services
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            Fast, Reliable & Affordable Repairs for All Your Devices
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
              Get a Quote
            </button>
            <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary transition">
              Our Services
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
