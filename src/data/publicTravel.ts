import { tripDestinations, type TripDestination } from './tripDestinations.ts';
import { travelCollections, type TravelCollection } from './travelCollections.ts';

// The original CMS seed contains sales notes. Replace only those sentences,
// leaving later edits, custom destinations and route estimates intact.
const seedNotes = new Set([
  'Tuyến tốt để tạo lead nhóm bạn cuối tuần.',
  'Nên hỏi nhu cầu chở đồ ăn/uống để chọn cốp xe.',
  'Tuyến tốt để bán xe theo ngày ngắn hoặc khách thử xe điện.',
  'Nên gợi ý khách chọn giờ tránh cao điểm cầu Vĩnh Tuy.',
  'Phù hợp bán xe 7 chỗ cuối tuần.',
  'Nếu khách đi resort, cần xác nhận giờ check-in/check-out.',
  'Tuyến cao tốc phù hợp SEO thuê xe tự lái đi Hải Phòng.',
  'Cần tính cao tốc cao hơn tuyến ngắn.',
  'Cần tư vấn kỹ lịch di chuyển vì phà/cáp treo ảnh hưởng thời gian.',
  'Phù hợp lead nhóm bạn thuê xe 7 chỗ.',
  'Tuyến xa hơn Hạ Long nên cần tư vấn kỹ thời gian nhận/trả xe.',
  'Nếu khách ra đảo, cần hỏi rõ phương án gửi xe ở cảng.',
  'Không nên tư vấn xe nhỏ nếu khách đi đông hoặc nhiều đồ.',
  'Cần hỏi kỹ điểm lưu trú để xác định đường vào.',
  'Cần tư vấn kỹ về người lái, lịch nghỉ và tình trạng xe.',
  'Không nên tối ưu lịch quá gấp cho tuyến này.',
  'Tuyến phù hợp gia đình cần xe chủ động.',
  'Có thể tạo collection đi trong ngày gần Hà Nội.',
  'Tuyến tốt để tư vấn xe 5 chỗ, chi phí thấp.',
  'Không nên chạy xe sâu vào làng nếu cuối tuần đông.',
  'Cần hỏi khách giờ tàu trước khi chốt giờ nhận xe.',
  'Tuyến này không chỉ tính chi phí xe, còn có phí gửi xe và vé tàu.',
  'Tuyến này hợp nhu cầu công tác và gia đình về quê, không chỉ du lịch.',
  'Nếu khách đi biển, nên điều hướng sang Sầm Sơn để tư vấn xe/hành lý kỹ hơn.',
  'Không nên xếp cả Tràng An, Tam Cốc và Hang Múa quá sát nếu đi trong ngày.',
  'Tuyến này nên liên kết với page Ninh Bình để tránh trùng nội dung SEO.',
  'Tuyến này tốt cho nhu cầu thuê xe theo ngày ngắn.',
  'Có thể dùng làm điểm trung gian trong collection cao tốc/VETC.',
  'Tuyến tốt để tư vấn xe điện hoặc xe 5 chỗ chi phí thấp.',
  'Nếu đi lễ hội, cần hỏi kỹ điểm đỗ và giờ cấm đường tạm thời.',
]);

export function publicDestination(item: TripDestination): TripDestination {
  if (!item.notes.some(note => seedNotes.has(note))) return item;
  const defaults = tripDestinations.find(entry => entry.slug === item.slug);
  const notes = item.notes.map((note, i) => seedNotes.has(note) ? defaults?.notes[i] : note);
  return { ...item, notes: notes.filter((note): note is string => Boolean(note)) };
}

export function publicCollection(item: TravelCollection): TravelCollection {
  if (item.slug !== 'di-trong-ngay') return item;
  const defaults = travelCollections.find(entry => entry.slug === item.slug)!;
  const seed = 'Những điểm đến không cần ngủ lại, dễ biến thành đơn thuê xe tự lái hoặc xe có lái trong ngày.';
  return {
    ...item,
    description: item.description === seed ? defaults.description : item.description,
    seoDescription: item.seoDescription === seed ? defaults.seoDescription : item.seoDescription,
    ctaLabel: item.ctaLabel === 'Tư vấn xe trong ngày' ? defaults.ctaLabel : item.ctaLabel,
    destinationSlugs: item.destinationSlugs.filter(slug => slug !== 'noi-bai')
      .concat(item.destinationSlugs.filter(slug => slug === 'noi-bai')),
  };
}

// Rank by the share of destinations in common. Ties keep the CMS order.
export function relatedTravelCollections(current: TravelCollection, collections: readonly TravelCollection[]) {
  const routes = new Set(current.destinationSlugs);
  const seen = new Set([current.slug]);
  const ranked = [];
  for (const item of collections) {
    if (seen.has(item.slug)) continue;
    seen.add(item.slug);
    const other = new Set(item.destinationSlugs);
    let shared = 0;
    for (const slug of other) {
      if (routes.has(slug)) shared++;
    }
    const total = routes.size + other.size - shared;
    ranked.push({ item, score: total ? shared / total : 0 });
  }
  return ranked.sort((a, b) => b.score - a.score).slice(0, 4).map(({ item }) => item);
}
