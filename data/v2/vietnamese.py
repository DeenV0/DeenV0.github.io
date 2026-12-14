"""Vietnamese response selection. Programmatic reference labels, not human ratings."""
from hashlib import sha256
from collections import Counter
from datetime import date,timedelta
import random

SEED=20261214
DOMAINS=['support','data','inventory','work','sla','calendar','field','reading']
SPLITS=['train','validation','test']
LABELS=['A','B','tie','neither']

def question(domain,k,i):
    # Each group has a separate task and a single correct value.
    x=11+3*i+k
    y=2+(i+2*k)%7
    z=x+y
    a,b,c=[f'{letter}{x:02}{y:02}' for letter in 'KMT']
    a,b,c=random.Random(f'{domain}/{k}/{i}').sample([a,b,c],3)
    if domain=='support':
        return [
          (f'Phiếu {a} được chuyển từ nhóm Mạng sang nhóm Email, sau đó nhóm Máy chủ nhận lại. Nhóm nào đang giữ phiếu?', 'Máy chủ','Mạng','Email','Theo lần chuyển cuối.'),
          (f'Trong hàng đợi có {x} phiếu mở và {y} phiếu tạm dừng. Chỉ phiếu mở cần gọi lại. Có bao nhiêu cuộc gọi cần thực hiện?',x,z,y,'Chỉ tính phiếu mở.'),
          (f'Mã {a} được mở lúc 08:00, đóng lúc 09:00 rồi mở lại lúc 10:00. Trạng thái cuối là gì?', 'Đang mở','Đã đóng','Tạm dừng','Lấy trạng thái sự kiện 10:00.'),
          (f'Nhật ký ghi {a}, {a}, {b}, {c}, {a}, {b}. Mã nào xuất hiện đúng hai lần?',b,a,c,'Đếm số lần xuất hiện của từng mã.'),
          (f'Phiếu {a} ghi lỗi VPN, {b} ghi lỗi máy in và {c} ghi lỗi thư điện tử. Cần chuyển mã nào cho nhóm in ấn?',b,c,a,'Đối chiếu mô tả lỗi máy in.')
        ][k]
    if domain=='data':
        return [
          (f'Có {x} dòng dữ liệu và {y} bản sao thừa. Sau khi loại bản sao còn mấy dòng?',x-y,x,z,f'{x} − {y}.'),
          (f'Tìm trung vị của ba giá trị {z}, {y}, {x}.',x,z,y,'Sắp tăng dần, lấy số ở giữa.'),
          (f'Tệp có {x} dòng kể cả một tiêu đề và {y} dòng trống. Có bao nhiêu dòng dữ liệu không trống?',x-y-1,x-y,x-1,'Trừ cả tiêu đề và dòng trống.'),
          (f'Cho dãy [0, {x}, null, {y}, null]. Loại riêng null rồi tính trung bình cộng. Kết quả bằng bao nhiêu? Làm tròn đến số nguyên gần nhất.',round(z/3),round(z/2),z,'Số 0 vẫn được tính trong mẫu số 3.'),
          (f'Cột khóa chứa {a}, {b}, {a}, {c}, {b}. Sau khi giữ lần xuất hiện đầu tiên của từng mã, dòng thứ ba còn lại có mã nào?',c,a,b,'Thứ tự giữ lại là lần xuất hiện đầu tiên.')
        ][k]
    if domain=='inventory':
        return [
          (f'Kho có {x} chiếc, xuất {y} chiếc rồi nhập lại 1 chiếc. Cuối ngày còn bao nhiêu chiếc?',x-y+1,x-y,x+y-1,'Tồn đầu trừ xuất cộng nhập lại.'),
          (f'Mỗi thùng có {x} chai. Đã mở {y} thùng đầy để lấy ra tổng cộng 2 chai. Còn bao nhiêu chai trong các thùng này?',x*y-2,x*y,x*(y-2),'Trừ hai chai trên tổng tất cả thùng.'),
          (f'Sản phẩm {a} có {x} chiếc ở kho Bắc, {y} chiếc ở kho Nam. Kho Bắc chuyển {y} chiếc sang kho Nam. Hai kho còn tổng cộng bao nhiêu?',z,x,x-y,'Chuyển nội bộ không đổi tổng tồn.'),
          (f'Giá trị tồn của {x} hộp là {x*y} nghìn đồng. Mỗi hộp cùng giá. Đơn giá tính bằng nghìn đồng là bao nhiêu?',y,x,x*y,'Chia tổng giá trị cho số hộp.'),
          (f'Có {x} sản phẩm, trong đó {y} sản phẩm đã giữ chỗ và 1 sản phẩm khác đang sửa. Hỏi số sản phẩm sẵn sàng bán.',x-y-1,x-y,x-1,'Loại cả hai nhóm không giao được.')
        ][k]
    if domain=='work':
        return [
          (f'Ca bắt đầu lúc 22:{x:02} và kết thúc lúc 02:{x:02} hôm sau. Nghỉ {y} phút. Số phút thực làm là bao nhiêu?',240-y,240,240+y,'Qua nửa đêm là 4 giờ rồi trừ giờ nghỉ.'),
          (f'Ca sáng làm {x} phút, ca chiều dài gấp đôi ca sáng. Tổng phút làm trong ngày bằng bao nhiêu?',x*3,x*2,x+2,'Cộng thời lượng hai ca.'),
          (f'Đơn giá {x} nghìn đồng mỗi giờ. Làm {y} giờ đúng đơn giá, chưa có khoản khác. Thu nhập tính bằng nghìn đồng là bao nhiêu?',x*y,z,x,'Nhân giờ với đơn giá.'),
          (f'Tổng thời gian ghi nhận là {x} giờ. Ca bị bỏ sót dài {y} giờ. Số phút cần bổ sung là bao nhiêu?',60*y,y,60*z,'Chỉ quy đổi phần bị thiếu.'),
          (f'Quy ước một công bằng 8 giờ. Người làm đủ {i+2} công và thêm nửa công đã làm bao nhiêu giờ?',8*(i+2)+4,8*(i+2),8*(i+3),'Nửa công tương ứng bốn giờ.')
        ][k]
    if domain=='sla':
        return [
          (f'Ngưỡng xử lý là {z} phút, đã dùng {x} phút. Còn bao nhiêu phút trước hạn?',y,z,x,'Lấy thời hạn trừ thời gian đã dùng.'),
          (f'Phiếu {a} có hạn 10:{x:02}. Đóng đúng 10:{x:02}. Quy tắc chỉ ghi trễ khi đóng sau hạn. Phân loại phiếu.', 'Đúng hạn','Trễ hạn','Chưa đóng','Thời điểm bằng hạn vẫn đạt.'),
          (f'Số phiếu đóng đúng hạn là {x}, trễ hạn là {y}, đang mở là 1. Mẫu số khi tính tỷ lệ đạt trên phiếu đã đóng bằng bao nhiêu?',z,z+1,x,'Chỉ cộng hai nhóm đã đóng.'),
          (f'Ba phiếu {a}, {b}, {c} lần lượt còn {x}, {z}, {y} phút. Nếu ưu tiên phiếu sắp hết hạn nhất thì chọn mã nào?',c,a,b,'Chọn số phút còn lại nhỏ nhất.'),
          (f'Trước đây giới hạn là {x} phút, nay giảm {y} phút. Một phiếu xử lý hết {x+1} phút. Theo quy tắc mới phiếu trễ mấy phút?',y+1,1,y,'Thời gian xử lý trừ ngưỡng mới.')
        ][k]
    if domain=='calendar':
        year=2024+4*i
        start=date(2025,3,x if x<=28 else x-20)
        fmt=lambda d:d.isoformat()
        return [
          (f'Lịch bắt đầu ngày {start}. Sau đúng {y} ngày là ngày nào? Dùng dạng YYYY-MM-DD.',fmt(start+timedelta(days=y)),fmt(start+timedelta(days=y-1)),fmt(start+timedelta(days=y+1)),'Ngày bắt đầu tính là mốc 0.'),
          (f'Ngày tiếp theo sau 28/02/{year} là ngày nào theo dạng DD/MM/YYYY?',f'29/02/{year}',f'01/03/{year}',f'28/02/{year}','Năm này có ngày 29 tháng 2.'),
          (f'Bắt đầu lúc 09:{x:02} và kết thúc lúc 10:{y:02} cùng ngày. Đã qua bao nhiêu phút?',60+y-x,60+x-y,x-y,'Đổi hai thời điểm về phút và lấy hiệu.'),
          (f'Kỳ báo cáo tính cả ngày đầu và cuối, từ 01/05/{year} đến {x:02}/05/{year}. Kỳ này gồm bao nhiêu ngày?',x,x-1,x+1,'Tính cả hai đầu mút.') if x<=31 else
          (f'Kỳ báo cáo tính cả ngày đầu và cuối, từ 01/05/{year} đến 09/05/{year}. Kỳ này gồm bao nhiêu ngày?',9,8,10,'Tính cả hai đầu mút.'),
          (f'Bây giờ là 23:{x:02}. Sau 45 phút đồng hồ chỉ mấy giờ? Dùng HH:MM.',f'00:{x-15:02}',f'23:{x:02}',f'00:{x:02}','Cộng 45 phút và chuyển sang ngày tiếp theo.')
        ][k]
    if domain=='field':
        return [
          (f'Ô thử có {x} cây. Mỗi cây được quan sát {y} lá. Tổng số lá đã quan sát là bao nhiêu?',x*y,z,x*y+1,'Nhân số cây với số lá trên mỗi cây.'),
          (f'Bảng khảo sát ghi {x} cây có triệu chứng trong đúng 100 cây. Tỷ lệ có triệu chứng là bao nhiêu phần trăm? Ghi trị số.',x,100-x,100,'Mẫu số bằng 100 nên trị số phần trăm bằng số cây.'),
          (f'Có {x} mẫu đất, mỗi mẫu tách thành hai phần. Sau khi loại {y} phần bị mất nhãn, còn bao nhiêu phần?',2*x-y,2*(x-y),2*x,'Tách trước rồi loại từng phần.'),
          (f'Vườn 1 thu {x} kg, vườn 2 thu {z} kg. Vườn 2 thu nhiều hơn bao nhiêu kg?',y,z+x,z,'Lấy sản lượng vườn 2 trừ vườn 1.'),
          (f'Ba lô {a}, {b}, {c} có số quả đạt chuẩn lần lượt là {x}, {z}, {y}. Lô nào nhiều quả đạt chuẩn nhất?',b,c,a,'Chọn lô có số quả đạt chuẩn lớn nhất.')
        ][k]
    return [
      (f'Ghi chú: “Duyệt {a}, hoãn {b}, loại {c}”. Mã nào chưa được duyệt nhưng cũng chưa bị loại?',b,a,c,'Hoãn nghĩa là chưa có quyết định cuối cùng.'),
      (f'Trích đúng phần sau dấu gạch chéo trong chuỗi {a}/{b}.',b,a,c,'Lấy cụm bên phải dấu /.'),
      (f'Thông báo cũ nêu cổng {a}. Thông báo mới thay bằng {b}, còn {c} chỉ dự phòng. Cổng chính hiện tại là gì?',b,c,a,'Dùng thông báo mới nhất, bỏ cổng dự phòng.'),
      (f'Bảng ghi “{a}: đã nhận, {b}: chưa xác định, {c}: đã từ chối”. Mã nào bị từ chối rõ ràng?',c,a,b,'Không đồng nhất chưa xác định với bị từ chối.'),
      (f'Lấy hai ký tự đầu của mã {a}.',a[:2],a[-2:],a[1:3],'Đọc từ trái sang phải, giữ đúng hai ký tự.')
    ][k]

def generate():
    records=[]
    for d,domain in enumerate(DOMAINS):
        for k in range(5):
            family=f'{domain}-{k+1}'
            split=['train']*3+['validation','test']
            assigned=split[(k+2*d)%5]
            rng=random.Random(SEED+100*d+k)
            labels=LABELS*2
            rng.shuffle(labels)
            for i,label in enumerate(labels):
                q,correct,bad1,bad2,why=question(domain,k,i)
                assert len({str(correct),str(bad1),str(bad2)})==3, (domain,k,i)
                if rng.randrange(2):bad1,bad2=bad2,bad1
                answers={'A':(correct,bad1),'B':(bad1,correct),'tie':(correct,correct),'neither':(bad1,bad2)}[label]
                styles=rng.sample(['{}','Kết quả là {}.','Đáp án: {}.','Theo đề bài, đáp án là {}.'],2)
                sid='VI-'+sha256(q.encode()).hexdigest()[:12]
                item=dict(id=sid,domain=domain,prompt=q,A=styles[0].format(answers[0]),B=styles[1].format(answers[1]))
                ref=dict(id=sid,family=family,answer=str(correct),preference=label,reason=why)
                records.append((assigned,item,ref))
    return sorted(records,key=lambda x:x[1]['id'])

if __name__=='__main__':
    print(Counter((s,r['preference']) for s,_,r in generate()))
