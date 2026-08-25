package usecase

import (
    "context"
    "fmt"

    "github.com/google/uuid"
    order_dto "main/internal/dto/order_dto"
    "main/internal/models"
    "main/internal/repo"
)

type OrderService interface {
    List(ctx context.Context) ([]models.Order, error)
    Create(ctx context.Context, o *models.Order) (*models.Order, error)
    GetByID(ctx context.Context, id uuid.UUID) (*models.Order, error)
    UpdateOrder(ctx context.Context, id string, req order_dto.UpdateOrderRequest) (*models.Order, error)
    DeleteOrder(ctx context.Context, id string) error
}

type orderService struct{ 
    r repo.OrderRepository
    pr repo.ProductRepository
 }

func NewOrderService(r repo.OrderRepository, pr repo.ProductRepository) OrderService { return &orderService{r: r, pr: pr} }

func (s *orderService) List(ctx context.Context) ([]models.Order, error) {
    return s.r.List(ctx)
}

func (s *orderService) Create(ctx context.Context, o *models.Order) (*models.Order, error) {
    if err := s.r.Create(ctx, o); err != nil {
        return nil, err
    }
    return o, nil
}

func (s *orderService) GetByID(ctx context.Context, id uuid.UUID) (*models.Order, error) {
    return s.r.GetByID(ctx, id)
}

func (s *orderService) UpdateOrder(ctx context.Context, id string, req order_dto.UpdateOrderRequest) (*models.Order, error) {
    uid, err := uuid.Parse(id)
    if err != nil {
        return nil, err
    }

    o, err := s.r.GetByID(ctx, uid)
    if err != nil {
        return nil, err
    }

    if req.Name != nil {
        o.Name = *req.Name
    }

    if req.Status != "" {
        // (คุณอาจจะต้องแปลง string เป็น models.OrderStatus ก่อน
        // ขึ้นอยู่กับ DTO ของคุณ แต่ถ้า DTO เป็น string ก็ใช้ได้เลย)
        o.Status = models.OrderStatus(req.Status) 
    }

    if req.Products != nil {
        parsed := make([]string, 0, len(*req.Products))
        for _, ps := range *req.Products {
            if _, perr := uuid.Parse(ps); perr != nil { // Still validate
                return nil, fmt.Errorf("invalid product id in products list: %w", perr)
            }
            parsed = append(parsed, ps) // Appending string
        }
        o.ProductIDs = parsed
    }

    if err := s.r.UpdateOrder(ctx, o); err != nil {
        return nil, err
    }
    return o, nil
}

func (s *orderService) DeleteOrder(ctx context.Context, id string) error {
    uid, err := uuid.Parse(id)
    if err != nil {
        return fmt.Errorf("invalid order ID: %w", err)
    }

    order, err := s.r.GetByID(ctx, uid)
    if err != nil {
        return fmt.Errorf("failed to get order for deletion: %w", err)
    }

    // --- ขั้นตอนที่ 2: ตรวจสอบเงื่อนไข "completed" ---
    if order.Status == models.OrderStatusCompleted {
        // ถ้า completed แล้ว ให้ลบ Order ทิ้งเลย โดยไม่คืนสต็อก
        return s.r.DeleteOrder(ctx, id)
    }

    // --- ขั้นตอนที่ 3: Logic คืนสต็อก (สำหรับ Order ที่ยังไม่ completed) ---

    // 3a. นับจำนวนสินค้าใน Order นี้
    // (จาก `["prodA", "prodA", "prodB"]` เป็น map `{"prodA": 2, "prodB": 1}`)
    productCounts := make(map[string]int)
    for _, pid := range order.ProductIDs {
        productCounts[pid]++
    }

    // 3b. วนลูปเพื่อคืนสินค้าแต่ละชิ้นเข้า Inventory
    for productIDStr, quantity := range productCounts {
        if quantity == 0 {
            continue
        }
        
        pUID, err := uuid.Parse(productIDStr)
        if err != nil {
            fmt.Printf("WARNING: invalid product ID %s in order %s. Skipping stock restore.\n", productIDStr, id)
            continue
        }

        // ดึง Product ปัจจุบันจาก DB
        // (คุณต้องมีฟังก์ชัน GetByID ใน ProductRepository ของคุณ)
        product, err := s.pr.GetByID(ctx, pUID) 
        if err != nil {
            fmt.Printf("WARNING: failed to get product %s for stock restore: %v\n", productIDStr, err)
            continue
        }

        // คืนสต็อก (Unit คือ field ที่คุณใช้ในหน้า Product)
        product.Unit = product.Unit + quantity 

        // บันทึก Product ที่อัปเดตแล้วลง DB
        // (คุณต้องมีฟังก์ชัน Update ใน ProductRepository ของคุณ)
        if err := s.pr.UpdateProduct(ctx, product); err != nil {
            // ถ้าคืนสต็อกตัวใดตัวหนึ่งไม่สำเร็จ ให้หยุดทันทีและ báo lỗi
            return fmt.Errorf("failed to restore stock for product %s: %w", productIDStr, err)
        
        }
    }

    return s.r.DeleteOrder(ctx, id)
}