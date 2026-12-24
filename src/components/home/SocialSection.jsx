import PhotoPlaceholder from '@/components/PhotoPlaceholder';

export default function SocialSection() {
  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-8">
          Build <span className="gradient-text">Gallery</span>
        </h2>
        <div className="aspect-video rounded-3xl overflow-hidden">
          <PhotoPlaceholder label="Build photos and videos not yet available" />
        </div>
      </div>
    </section>
  );
}
