package com.ecomm.ecomm.services.admin.category;

import com.ecomm.ecomm.dto.CategoryDto;
import com.ecomm.ecomm.entity.Category;

import java.util.List;

public interface CategoryService {

    Category createcategory(CategoryDto categoryDto);

    List<Category> getAllCategories();
}
