import ServiceCard from './ServiceCard';

const services = [
  {
    title: 'Phone Repair',
    description: 'Screen replacement, battery issues, water damage and more for all smartphone brands.',
    icon: '📱'
  },
  {
    title: 'Laptop Repair',
    description: 'Hardware upgrades, screen repair, keyboard replacement and software fixes.',
    icon: '💻'
  },
  {
    title: 'Tablet Repair',
    description: 'iPad and Android tablet repairs including screen and battery replacement.',
    icon: '📲'
  },
  {
    title: 'Computer Repair',
    description: 'Desktop PC repairs, virus removal, data recovery and hardware upgrades.',
    icon: '🖥️'
  },
  {
    title: 'Game Console',
    description: 'PlayStation, Xbox and Nintendo repair services for all gaming issues.',
    icon: '🎮'
  },
  {
    title: 'Smart Watch',
    description: 'Apple Watch, Samsung and other smartwatch repairs and battery replacement.',
    icon: '⌚'
  }
];

const Services = () => {
  return (
    <section id="services" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Our Services
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            We offer comprehensive repair services for all your electronic devices with quick turnaround times.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <ServiceCard key={index} {...service} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
