package categorydto

type CreateCategoryRequest struct {
	CategoryName string `json:"category_name" binding:"required"`
}

type CategoryDTO struct{
	ID string `json:"id"`
	Name string `json:"category_name"`
}

