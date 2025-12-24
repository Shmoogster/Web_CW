import os
from PIL import Image

def resize_png_files(scale_factor=(2/1.5)):
    """
    Находит все PNG файлы в текущей директории и увеличивает их размер
    """
    # Получаем список файлов в текущей директории
    for filename in os.listdir('.'):
        # Проверяем, что файл имеет расширение .png (без учета регистра)
        if filename.lower().endswith('.png'):
            try:
                # Открываем изображение
                with Image.open(filename) as img:
                    # Получаем текущие размеры
                    width, height = img.size
                    
                    # Вычисляем новые размеры
                    new_width = int(32)
                    new_height = int(32)
                    
                    # Изменяем размер изображения
                    resized_img = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
                    
                    # Сохраняем изображение (перезаписываем оригинальный файл)
                    resized_img.save(filename)
                    
                    print(f"Изменен: {filename} ({width}x{height} -> {new_width}x{new_height})")
                    
            except Exception as e:
                print(f"Ошибка при обработке {filename}: {e}")

if __name__ == "__main__":
    # Запрашиваем подтверждение у пользователя
    print("Этот скрипт найдет все PNG файлы в текущей директории")
    print("и увеличит их размер в 1.5 раза (перезапишет оригинальные файлы).")
    confirm = input("Продолжить? (y/n): ")
    
    if confirm.lower() == 'y':
        resize_png_files()
        print("Готово!")
    else:
        print("Отменено.")